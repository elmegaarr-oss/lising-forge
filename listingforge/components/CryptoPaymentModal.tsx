'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { Copy, Check, X, Loader2, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react'

export interface PaymentData {
  order_id:     string
  payment_id:   number
  pay_address:  string
  pay_amount:   number
  pay_currency: string
  expires_at:   string | null
  credits:      number
  price_usd:    number
  label:        string
}

type PayStatus = 'waiting' | 'confirming' | 'confirmed' | 'sending' | 'finished' | 'failed' | 'expired'

const STATUS_CONFIG: Record<PayStatus, { label: string; color: string; pulse: boolean }> = {
  waiting:    { label: 'Waiting for payment',     color: 'text-yellow-400', pulse: true  },
  confirming: { label: 'Confirming transaction',  color: 'text-blue-400',   pulse: true  },
  confirmed:  { label: 'Confirmed, processing',   color: 'text-blue-400',   pulse: true  },
  sending:    { label: 'Sending credits',          color: 'text-brand',      pulse: true  },
  finished:   { label: 'Payment complete!',        color: 'text-green-400',  pulse: false },
  failed:     { label: 'Payment failed',           color: 'text-red-400',    pulse: false },
  expired:    { label: 'Payment expired',          color: 'text-gray-400',   pulse: false },
}

const STEPS: PayStatus[] = ['waiting', 'confirming', 'confirmed', 'finished']

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
      <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2 border border-gray-700">
        <span className="flex-1 text-sm text-white font-mono truncate">{value}</span>
        <button onClick={copy} className="shrink-0 p-1 rounded hover:bg-gray-700 transition-colors">
          {copied
            ? <Check size={14} className="text-green-400" />
            : <Copy size={14} className="text-gray-400" />}
        </button>
      </div>
    </div>
  )
}

function Countdown({ expiresAt }: { expiresAt: string }) {
  const [secs, setSecs] = useState(0)
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
      setSecs(diff)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [expiresAt])
  const m = String(Math.floor(secs / 60)).padStart(2, '0')
  const s = String(secs % 60).padStart(2, '0')
  const urgent = secs < 120
  return (
    <span className={`font-mono text-sm ${urgent ? 'text-red-400' : 'text-gray-400'}`}>
      <Clock size={12} className="inline mr-1" />{m}:{s}
    </span>
  )
}

function ProgressSteps({ status }: { status: PayStatus }) {
  const stepIdx = STEPS.indexOf(status as any)
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const done    = stepIdx > i
        const active  = stepIdx === i
        const failed  = status === 'failed' || status === 'expired'
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
              failed && i <= stepIdx
                ? 'border-red-500 bg-red-500/20 text-red-400'
                : done
                ? 'border-green-500 bg-green-500 text-white'
                : active
                ? 'border-brand bg-brand/20 text-brand'
                : 'border-gray-700 bg-gray-800 text-gray-600'
            }`}>
              {done ? <Check size={12} /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 transition-all ${done ? 'bg-green-500' : 'bg-gray-700'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

interface Props {
  payment: PaymentData
  onClose: () => void
  onSuccess: (credits: number) => void
}

export default function CryptoPaymentModal({ payment, onClose, onSuccess }: Props) {
  const [status, setStatus]         = useState<PayStatus>('waiting')
  const [creditsAdded, setCreditsAdded] = useState(0)
  const [actuallyPaid, setActuallyPaid] = useState(0)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const doneRef = useRef(false)

  const poll = useCallback(async () => {
    if (doneRef.current) return
    try {
      const res  = await fetch(`/api/payments/status?order_id=${payment.order_id}`)
      const data = await res.json()
      const st: PayStatus = data.status ?? 'waiting'
      setStatus(st)
      if (data.actually_paid) setActuallyPaid(data.actually_paid)
      if (st === 'finished' || st === 'confirmed') {
        doneRef.current = true
        if (pollRef.current) clearInterval(pollRef.current)
        setCreditsAdded(data.credits_added ?? payment.credits)
        setTimeout(() => onSuccess(data.credits_added ?? payment.credits), 1800)
      }
      if (st === 'failed' || st === 'expired') {
        doneRef.current = true
        if (pollRef.current) clearInterval(pollRef.current)
      }
    } catch {}
  }, [payment.order_id, payment.credits, onSuccess])

  useEffect(() => {
    poll()
    pollRef.current = setInterval(poll, 5000)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [poll])

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&color=ffffff&bgcolor=1f2937&data=${encodeURIComponent(payment.pay_address)}`
  const cfg   = STATUS_CONFIG[status] ?? STATUS_CONFIG.waiting
  const isDone = status === 'finished' || status === 'confirmed'
  const isFail = status === 'failed' || status === 'expired'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-gray-900 rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <div>
            <h2 className="font-bold text-white">
              {isDone ? 'Payment confirmed!' : `Pay ${payment.pay_amount.toFixed(2)} USDT`}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {payment.label} plan · {payment.credits} credits · ${payment.price_usd}
            </p>
          </div>
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">

          {/* Success state */}
          {isDone && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 size={52} className="text-green-400" />
              <div>
                <p className="text-white font-semibold text-lg">
                  {creditsAdded} credits added to your account
                </p>
                <p className="text-gray-500 text-sm mt-1">You can now generate listings</p>
              </div>
            </div>
          )}

          {/* Failed state */}
          {isFail && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <XCircle size={52} className="text-red-400" />
              <div>
                <p className="text-white font-semibold">
                  {status === 'expired' ? 'Payment expired' : 'Payment failed'}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  {status === 'expired'
                    ? 'The payment window has closed. Please start a new payment.'
                    : 'Something went wrong. Please contact support if funds were deducted.'}
                </p>
              </div>
            </div>
          )}

          {/* Active payment */}
          {!isDone && !isFail && (
            <>
              {/* Progress steps */}
              <ProgressSteps status={status} />

              {/* Status indicator */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {cfg.pulse
                    ? <Loader2 size={14} className={`animate-spin ${cfg.color}`} />
                    : <CheckCircle2 size={14} className={cfg.color} />}
                  <span className={`text-sm font-medium ${cfg.color}`}>{cfg.label}</span>
                </div>
                {payment.expires_at && <Countdown expiresAt={payment.expires_at} />}
              </div>

              {/* QR + address */}
              <div className="flex gap-4 items-start">
                <img src={qrUrl} alt="QR code" width={100} height={100}
                  className="rounded-lg border border-gray-700 shrink-0" />
                <div className="flex-1 space-y-1 min-w-0">
                  <p className="text-xs text-gray-500">Send <strong className="text-white">exactly</strong></p>
                  <p className="text-2xl font-bold text-white">
                    {payment.pay_amount.toFixed(6)}
                    <span className="text-sm text-gray-400 ml-1">USDT</span>
                  </p>
                  <p className="text-xs text-gray-500">TRC-20 network (Tron)</p>
                  {actuallyPaid > 0 && (
                    <p className="text-xs text-green-400">Received: {actuallyPaid} USDT</p>
                  )}
                </div>
              </div>

              {/* Copy fields */}
              <CopyField label="Wallet address (TRC-20)" value={payment.pay_address} />
              <CopyField label="Amount (USDT)" value={payment.pay_amount.toFixed(6)} />

              {/* Warning */}
              <div className="flex items-start gap-2 text-xs text-yellow-500/80 bg-yellow-900/10 border border-yellow-600/20 rounded-lg px-3 py-2">
                <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                <span>
                  Send the exact amount shown. Only USDT on the TRC-20 (Tron) network.
                  Sending other coins will result in loss of funds.
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5">
          {isDone ? (
            <button onClick={onClose} className="btn-primary w-full py-2.5">
              Continue generating listings →
            </button>
          ) : isFail ? (
            <button onClick={onClose} className="btn-secondary w-full py-2.5">
              Close
            </button>
          ) : (
            <p className="text-center text-xs text-gray-600">
              You can close this window — credits are added automatically once confirmed
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
