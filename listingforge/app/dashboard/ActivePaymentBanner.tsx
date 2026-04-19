'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, CheckCircle2, XCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react'

type NpStatus = 'waiting' | 'confirming' | 'confirmed' | 'sending' | 'finished' | 'failed' | 'expired'

interface ActivePayment {
  id: string
  credits: number
  pay_amount: number
  pay_currency: string
  expires_at: string | null
  nowpayments_id: string
  amount_usd: number
}

interface PaymentState {
  payment: ActivePayment
  status: NpStatus
  actually_paid: number
  done: boolean
}

function Countdown({ expiresAt }: { expiresAt: string }) {
  const [secs, setSecs] = useState(0)
  useEffect(() => {
    const tick = () => setSecs(Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)))
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id)
  }, [expiresAt])
  if (secs <= 0) return <span className="text-gray-500 text-xs">Expiring</span>
  const m = String(Math.floor(secs / 60)).padStart(2, '0')
  const s = String(secs % 60).padStart(2, '0')
  return <span className={`font-mono text-xs ${secs < 120 ? 'text-red-400' : 'text-gray-400'}`}><Clock size={10} className="inline mr-0.5" />{m}:{s}</span>
}

const STATUS_LABEL: Record<NpStatus, string> = {
  waiting:    'Waiting for payment',
  confirming: 'Confirming on blockchain…',
  confirmed:  'Confirmed — crediting…',
  sending:    'Adding credits…',
  finished:   'Credits added',
  failed:     'Payment failed',
  expired:    'Expired',
}
const STATUS_COLOR: Record<NpStatus, string> = {
  waiting:    'text-yellow-400',
  confirming: 'text-blue-400',
  confirmed:  'text-blue-400',
  sending:    'text-brand',
  finished:   'text-green-400',
  failed:     'text-red-400',
  expired:    'text-gray-500',
}

export default function ActivePaymentBanner() {
  const router = useRouter()
  const [states, setStates] = useState<PaymentState[]>([])
  const [expanded, setExpanded] = useState(true)
  const [dismissed, setDismissed] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const loadedRef = useRef(false)

  const fetchActive = useCallback(async () => {
    try {
      const res = await fetch('/api/payments/active')
      if (!res.ok) return
      const { payments } = await res.json()
      if (payments?.length) {
        setStates(prev => {
          const existing = new Map(prev.map((s: PaymentState) => [s.payment.id, s]))
          return payments.map((p: ActivePayment) => existing.get(p.id) ?? { payment: p, status: 'waiting' as NpStatus, actually_paid: 0, done: false })
        })
      }
    } catch {}
  }, [])

  const pollStatuses = useCallback(async () => {
    setStates(prev => {
      if (!prev.length) return prev
      const pending = prev.filter(s => !s.done)
      if (!pending.length) return prev

      pending.forEach(async (s) => {
        try {
          const res = await fetch(`/api/payments/status?order_id=${s.payment.id}`)
          if (!res.ok) return
          const data = await res.json()
          const st: NpStatus = data.status ?? 'waiting'

          setStates(cur => cur.map(item => {
            if (item.payment.id !== s.payment.id) return item
            const done = st === 'finished' || st === 'confirmed' || st === 'failed' || st === 'expired'
            if ((st === 'finished' || st === 'confirmed') && !item.done) {
              // Credits added — refresh page after short delay
              setTimeout(() => router.refresh(), 1500)
            }
            return { ...item, status: st, actually_paid: data.actually_paid ?? item.actually_paid, done }
          }))
        } catch {}
      })
      return prev
    })
  }, [router])

  useEffect(() => {
    if (loadedRef.current) return
    loadedRef.current = true
    fetchActive()
  }, [fetchActive])

  useEffect(() => {
    if (!states.length) return
    pollRef.current = setInterval(pollStatuses, 5000)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [states.length, pollStatuses])

  if (!states.length || dismissed) return null

  const allDone = states.every(s => s.done)
  const anySuccess = states.some(s => s.status === 'finished' || s.status === 'confirmed')

  return (
    <div className={`rounded-xl border shadow-lg overflow-hidden transition-all ${
      anySuccess
        ? 'border-green-700/50 bg-green-900/20'
        : 'border-brand/30 bg-brand/5'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 cursor-pointer" onClick={() => setExpanded(e => !e)}>
        <div className="flex items-center gap-2">
          {anySuccess
            ? <CheckCircle2 size={16} className="text-green-400" />
            : <Loader2 size={16} className="animate-spin text-brand" />}
          <span className="text-sm font-medium text-white">
            {anySuccess
              ? `Payment confirmed — ${states.filter(s => s.status === 'finished' || s.status === 'confirmed').reduce((a, s) => a + s.payment.credits, 0)} credits added`
              : `${states.filter(s => !s.done).length} payment${states.filter(s => !s.done).length > 1 ? 's' : ''} in progress`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {allDone && (
            <button onClick={(e) => { e.stopPropagation(); setDismissed(true) }}
              className="text-xs text-gray-500 hover:text-gray-300 px-2 py-0.5 rounded hover:bg-gray-800 transition-colors">
              Dismiss
            </button>
          )}
          {expanded ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
        </div>
      </div>

      {/* Payment rows */}
      {expanded && (
        <div className="border-t border-gray-800 divide-y divide-gray-800">
          {states.map(({ payment, status, actually_paid }) => {
            const isActive = !['finished', 'confirmed', 'failed', 'expired'].includes(status)
            const isSuccess = status === 'finished' || status === 'confirmed'
            const isFail = status === 'failed' || status === 'expired'
            return (
              <div key={payment.id} className="px-4 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {isSuccess
                    ? <CheckCircle2 size={14} className="text-green-400 shrink-0" />
                    : isFail
                    ? <XCircle size={14} className="text-red-400 shrink-0" />
                    : <Loader2 size={14} className="animate-spin text-brand shrink-0" />}
                  <div className="min-w-0">
                    <p className={`text-sm font-medium ${STATUS_COLOR[status]}`}>
                      {STATUS_LABEL[status]}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {payment.credits} credits · ${payment.amount_usd}
                      {actually_paid > 0 && ` · received ${actually_paid} USDT`}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  {isActive && payment.expires_at && (
                    <Countdown expiresAt={payment.expires_at} />
                  )}
                  {isActive && (
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                      Live
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
