'use client'
import { useState } from 'react'
import { Loader2, Bitcoin, CheckCircle, Zap, Calendar, Image as ImageIcon } from 'lucide-react'
import CryptoPaymentModal, { type PaymentData } from '@/components/CryptoPaymentModal'
import { useRouter } from 'next/navigation'
import type { CreditPackage } from '@/lib/nowpayments'

interface Props { packs: CreditPackage[]; plans: CreditPackage[] }

export default function BuyCredits({ packs, plans }: Props) {
  const [tab, setTab]                 = useState<'plans' | 'packs'>('packs')
  const [loading, setLoading]         = useState<string | null>(null)
  const [payment, setPayment]         = useState<PaymentData | null>(null)
  const [lastSuccess, setLastSuccess] = useState<number | null>(null)
  const [buyError, setBuyError]       = useState('')
  const router = useRouter()

  const buy = async (packageId: string) => {
    setLoading(packageId); setLastSuccess(null); setBuyError('')
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId }),
      })
      if (res.status === 429) { setBuyError('Too many requests. Please wait a moment and try again.'); return }
      if (!res.ok) { const j = await res.json().catch(() => ({})); setBuyError(j.error ?? 'Payment error. Please try again.'); return }
      setPayment(await res.json() as PaymentData)
    } catch { setBuyError('Network error. Check your connection and try again.') }
    finally { setLoading(null) }
  }

  const handleSuccess = (credits: number) => { setPayment(null); setLastSuccess(credits); router.refresh() }

  return (
    <>
      {payment && <CryptoPaymentModal payment={payment} onClose={() => setPayment(null)} onSuccess={handleSuccess} />}

      <div className="space-y-4">
        {lastSuccess !== null && (
          <div className="flex items-center gap-2 rounded-lg bg-green-900/20 border border-green-700/40 px-4 py-3 text-sm text-green-400">
            <CheckCircle size={16} className="shrink-0" /> {lastSuccess} credits added to your account!
          </div>
        )}

        {buyError && (
          <div className="flex items-start gap-2 rounded-lg bg-red-900/20 border border-red-700/40 px-4 py-3 text-sm text-red-400">
            <span className="shrink-0 mt-0.5">✕</span> {buyError}
          </div>
        )}

        {/* Crypto-only notice */}
        <div className="flex items-start gap-2.5 rounded-lg border border-yellow-700/30 bg-yellow-900/10 px-4 py-3 text-sm">
          <Bitcoin size={15} className="text-yellow-500 shrink-0 mt-0.5" />
          <div>
            <span className="text-yellow-300 font-medium">Cryptocurrency only</span>
            <span className="text-yellow-600"> — card payments are coming soon. </span>
            <span className="text-gray-500 text-xs">We accept USDT TRC-20 (Tron network). Credits are added automatically within 1–3 minutes of blockchain confirmation.</span>
          </div>
        </div>

        {/* Credit cost note */}
        <div className="flex flex-wrap gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1"><Zap size={11} className="text-brand" /> 1 credit = 1 listing</span>
          <span className="flex items-center gap-1"><ImageIcon size={11} className="text-purple-400" /> 2 credits = 1 photo listing</span>
          <span className="flex items-center gap-1"><Bitcoin size={11} className="text-yellow-500" /> USDT TRC-20 · ~3 min</span>
        </div>

        {/* Tabs */}
        <div className="flex rounded-lg border border-gray-800 overflow-hidden w-fit">
          <button onClick={() => setTab('plans')}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm transition-colors ${tab === 'plans' ? 'bg-brand/10 text-brand border-r border-gray-800' : 'text-gray-500 hover:text-gray-300 border-r border-gray-800'}`}>
            <Calendar size={13} /> Monthly Plans
          </button>
          <button onClick={() => setTab('packs')}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm transition-colors ${tab === 'packs' ? 'bg-brand/10 text-brand' : 'text-gray-500 hover:text-gray-300'}`}>
            <Zap size={13} /> Credit Packs
          </button>
        </div>

        {/* Monthly Plans */}
        {tab === 'plans' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {plans.map(pkg => (
              <div key={pkg.id}
                className={`relative border rounded-xl p-5 flex flex-col gap-3 transition-colors hover:border-brand/60 ${pkg.badge ? 'border-brand/40 bg-brand/5' : 'border-gray-700'}`}>
                {pkg.badge && (
                  <span className="absolute -top-2.5 left-4 text-xs px-2.5 py-0.5 rounded-full bg-brand text-black font-semibold">{pkg.badge}</span>
                )}
                <div>
                  <p className="font-semibold text-white">{pkg.label}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{pkg.description}</p>
                </div>
                <div>
                  <span className="text-2xl font-bold text-white">${pkg.price}</span>
                  <span className="text-gray-500 text-xs ml-1">/month</span>
                </div>
                <div className="text-xs text-gray-400 space-y-1">
                  <p>✓ {pkg.credits} credits included</p>
                  <p>✓ {Math.floor(pkg.credits / 2)}+ AI product images</p>
                  <p>✓ All platforms &amp; languages</p>
                  <p>✓ Credits never expire</p>
                </div>
                <button onClick={() => buy(pkg.id)} disabled={loading !== null}
                  className="btn-primary w-full py-2 text-sm flex items-center justify-center gap-1.5 mt-auto disabled:opacity-60">
                  {loading === pkg.id ? <Loader2 size={14} className="animate-spin" /> : <Bitcoin size={13} />}
                  Buy with Crypto
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Credit Packs */}
        {tab === 'packs' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
            {packs.map(pkg => (
              <div key={pkg.id}
                className={`relative border rounded-xl p-4 text-center hover:border-brand transition-colors ${pkg.badge ? 'border-brand/40 bg-brand/5' : 'border-gray-700'}`}>
                {pkg.badge && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-xs px-2.5 py-0.5 rounded-full bg-brand text-black font-semibold whitespace-nowrap">{pkg.badge}</span>
                )}
                <p className="text-brand font-bold text-lg">{pkg.credits}</p>
                <p className="text-gray-400 text-xs mb-1">credits</p>
                <p className="text-white font-semibold">${pkg.price}</p>
                <p className="text-gray-500 text-xs mb-3">{pkg.perCredit}/ea</p>
                <button onClick={() => buy(pkg.id)} disabled={loading !== null}
                  className="btn-primary w-full py-1.5 text-sm flex items-center justify-center gap-1 disabled:opacity-60">
                  {loading === pkg.id ? <Loader2 size={14} className="animate-spin" /> : <Bitcoin size={13} />}
                  Buy
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-600">
          Credits added automatically after confirmation · Credits never expire · Renew plans manually
        </p>
      </div>
    </>
  )
}
