'use client'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, XCircle, Clock } from 'lucide-react'

export default function PaymentStatus() {
  const params = useSearchParams()
  const status = params.get('payment')
  if (!status) return null

  if (status === 'success') {
    return (
      <div className="flex items-center gap-3 bg-green-900/20 border border-green-700/40 text-green-400 rounded-xl px-4 py-3 text-sm">
        <CheckCircle size={18} className="shrink-0" />
        <span>Payment successful! Credits have been added to your account.</span>
      </div>
    )
  }

  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 bg-gray-800/50 border border-gray-700 text-gray-400 rounded-xl px-4 py-3 text-sm">
        <XCircle size={18} className="shrink-0" />
        <span>Payment cancelled. No charges were made.</span>
      </div>
    )
  }

  if (status === 'pending') {
    return (
      <div className="flex items-center gap-3 bg-yellow-900/20 border border-yellow-700/40 text-yellow-400 rounded-xl px-4 py-3 text-sm">
        <Clock size={18} className="shrink-0" />
        <span>Payment is processing. Credits will appear shortly — refresh in a minute.</span>
      </div>
    )
  }

  return null
}
