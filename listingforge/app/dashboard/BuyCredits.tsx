'use client'
import { useState } from 'react'
import { Loader2, CheckCircle, ExternalLink, Zap } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n/context'

interface Package { id: string; credits: number; price: number; label: string }
interface Props { packages: Package[] }

export default function BuyCredits({ packages }: Props) {
  const [loading, setLoading]         = useState<string | null>(null)
  const [lastSuccess, setLastSuccess] = useState<number | null>(null)
  const [error, setError]             = useState<string | null>(null)
  const router = useRouter()
  const { t }  = useI18n()

  const buy = async (pkg: Package) => {
    setLoading(pkg.id)
    setError(null)
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId: pkg.id }),
      })
      if (res.status === 429) {
        setError('Too many requests. Please wait a moment.')
        return
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setError(json.error ?? 'Payment error. Please try again.')
        return
      }
      const { checkout_url } = await res.json()
      window.location.href = checkout_url
    } catch {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Success flash — shown after redirect back */}
      {lastSuccess !== null && (
        <div className="flex items-center gap-2 rounded-lg bg-green-900/20 border border-green-700/40 px-4 py-3 text-sm text-green-400">
          <CheckCircle size={16} className="shrink-0" />
          {lastSuccess} credits have been added to your account!
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-900/20 border border-red-700/40 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Payment methods note */}
      <p className="text-xs text-gray-500">
        Pay with <span className="text-gray-300">Bitcoin, USDT, ETH, LTC</span> and 100+ other cryptocurrencies.
        You will be redirected to a secure payment page.
      </p>

      {/* Packages grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {packages.map(pkg => (
          <div key={pkg.id}
            className="border border-gray-700 rounded-xl p-4 text-center hover:border-brand transition-colors group">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Zap size={14} className="text-brand" />
              <p className="text-brand font-bold text-lg">{pkg.credits}</p>
            </div>
            <p className="text-gray-400 text-xs mb-2">credits</p>
            <p className="text-white font-semibold text-lg">${pkg.price}</p>
            <p className="text-gray-500 text-xs mb-4">${(pkg.price / pkg.credits).toFixed(2)} / credit</p>
            <button
              onClick={() => buy(pkg)}
              disabled={loading !== null}
              className="btn-primary w-full py-2 text-sm flex items-center justify-center gap-1.5 disabled:opacity-60">
              {loading === pkg.id
                ? <Loader2 size={14} className="animate-spin" />
                : <ExternalLink size={13} />}
              Buy
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-600">
        Credits are added automatically after payment confirmation · Credits never expire
      </p>
    </div>
  )
}
