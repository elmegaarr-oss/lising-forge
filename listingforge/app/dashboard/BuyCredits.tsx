'use client'
import { useState } from 'react'
import { Loader2, CreditCard, Bitcoin } from 'lucide-react'

interface Package { id: string; credits: number; price: number; label: string }
interface Props { packages: Package[] }

type Method = 'card' | 'crypto'

export default function BuyCredits({ packages }: Props) {
  const [loading, setLoading] = useState<string | null>(null)
  const [method, setMethod] = useState<Method>('card')

  const buy = async (packageId: string) => {
    setLoading(packageId)
    try {
      const endpoint = method === 'card'
        ? '/api/payments/lemon/create'
        : '/api/payments/create'

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId }),
      })

      if (res.status === 429) {
        alert('Too many requests. Please wait a moment and try again.')
        return
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        alert(json.error ?? 'Payment error. Please try again.')
        return
      }

      const json = await res.json()
      const url = json.checkout_url ?? json.payment_url
      if (url) {
        window.location.href = url
      } else {
        alert('Could not start payment. Please try again.')
      }
    } catch {
      alert('Network error. Please check your connection and try again.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Payment method toggle */}
      <div className="flex gap-1 p-1 bg-gray-900 border border-gray-800 rounded-xl w-fit">
        <button
          onClick={() => setMethod('card')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            method === 'card'
              ? 'bg-brand text-white shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <CreditCard size={14} />
          Card / Local methods
        </button>
        <button
          onClick={() => setMethod('crypto')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            method === 'crypto'
              ? 'bg-brand text-white shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Bitcoin size={14} />
          Crypto (USDT)
        </button>
      </div>

      {/* Packages */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {packages.map(pkg => (
          <div key={pkg.id} className="border border-gray-700 rounded-xl p-4 text-center hover:border-brand transition-colors">
            <p className="text-brand font-bold text-lg">{pkg.credits}</p>
            <p className="text-gray-400 text-xs mb-1">credits</p>
            <p className="text-white font-semibold">${pkg.price}</p>
            <p className="text-gray-500 text-xs mb-3">${(pkg.price / pkg.credits).toFixed(2)}/ea</p>
            <button
              onClick={() => buy(pkg.id)}
              disabled={loading !== null}
              className="btn-primary w-full py-1.5 text-sm flex items-center justify-center gap-1 disabled:opacity-60"
            >
              {loading === pkg.id
                ? <Loader2 size={14} className="animate-spin" />
                : null}
              Buy
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-600">
        {method === 'card'
          ? 'Visa · Mastercard · Apple Pay · Google Pay · iDEAL · and 20+ local methods worldwide'
          : 'USDT TRC-20 (Tron network) · ~3 min confirmation · No card needed'}
      </p>
    </div>
  )
}
