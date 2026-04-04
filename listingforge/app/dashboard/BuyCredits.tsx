'use client'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'

interface Package { id: string; credits: number; price: number; label: string }
interface Props { packages: Package[] }

export default function BuyCredits({ packages }: Props) {
  const [loading, setLoading] = useState<string | null>(null)

  const buy = async (packageId: string) => {
    setLoading(packageId)
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId })
      })
      const { payment_url } = await res.json()
      if (payment_url) window.location.href = payment_url
    } catch (e) {
      alert('Payment error. Try again.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {packages.map(pkg => (
        <div key={pkg.id} className="border border-gray-700 rounded-xl p-4 text-center hover:border-brand transition-colors">
          <p className="text-brand font-bold text-lg">{pkg.credits}</p>
          <p className="text-gray-400 text-xs mb-1">credits</p>
          <p className="text-white font-semibold">${pkg.price}</p>
          <p className="text-gray-500 text-xs mb-3">${(pkg.price / pkg.credits).toFixed(2)}/ea</p>
          <button
            onClick={() => buy(pkg.id)}
            disabled={loading === pkg.id}
            className="btn-primary w-full py-1.5 text-sm flex items-center justify-center gap-1"
          >
            {loading === pkg.id ? <Loader2 size={14} className="animate-spin" /> : null}
            Buy
          </button>
        </div>
      ))}
    </div>
  )
}
