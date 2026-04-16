'use client'
import { useState } from 'react'
import { Loader2, Bitcoin, CheckCircle } from 'lucide-react'
import CryptoPaymentModal, { type PaymentData } from '@/components/CryptoPaymentModal'
import { useRouter } from 'next/navigation'

interface Package { id: string; credits: number; price: number; label: string }
interface Props { packages: Package[] }

export default function BuyCredits({ packages }: Props) {
  const [loading, setLoading]       = useState<string | null>(null)
  const [payment, setPayment]       = useState<PaymentData | null>(null)
  const [lastSuccess, setLastSuccess] = useState<number | null>(null)
  const router = useRouter()

  const buy = async (packageId: string) => {
    setLoading(packageId)
    setLastSuccess(null)
    try {
      const res = await fetch('/api/payments/create', {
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
      const data = await res.json()
      setPayment(data as PaymentData)
    } catch {
      alert('Network error. Please check your connection and try again.')
    } finally {
      setLoading(null)
    }
  }

  const handleSuccess = (credits: number) => {
    setPayment(null)
    setLastSuccess(credits)
    router.refresh() // refresh server component to update credit count
  }

  return (
    <>
      {/* Modal */}
      {payment && (
        <CryptoPaymentModal
          payment={payment}
          onClose={() => setPayment(null)}
          onSuccess={handleSuccess}
        />
      )}

      <div className="space-y-4">
        {/* Success flash */}
        {lastSuccess !== null && (
          <div className="flex items-center gap-2 rounded-lg bg-green-900/20 border border-green-700/40 px-4 py-3 text-sm text-green-400">
            <CheckCircle size={16} className="shrink-0" />
            {lastSuccess} credits have been added to your account!
          </div>
        )}

        {/* Method note */}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Bitcoin size={13} className="text-yellow-500" />
          USDT TRC-20 (Tron network) · ~3 min confirmation · No card needed
        </div>

        {/* Packages */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {packages.map(pkg => (
            <div key={pkg.id}
              className="border border-gray-700 rounded-xl p-4 text-center hover:border-brand transition-colors">
              <p className="text-brand font-bold text-lg">{pkg.credits}</p>
              <p className="text-gray-400 text-xs mb-1">credits</p>
              <p className="text-white font-semibold">${pkg.price}</p>
              <p className="text-gray-500 text-xs mb-3">${(pkg.price / pkg.credits).toFixed(2)}/ea</p>
              <button
                onClick={() => buy(pkg.id)}
                disabled={loading !== null}
                className="btn-primary w-full py-1.5 text-sm flex items-center justify-center gap-1 disabled:opacity-60">
                {loading === pkg.id
                  ? <Loader2 size={14} className="animate-spin" />
                  : <Bitcoin size={13} />}
                Buy
              </button>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-600">
          Credits are added automatically after payment confirmation · Credits never expire
        </p>
      </div>
    </>
  )
}
