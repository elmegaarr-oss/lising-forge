'use client'
import { useState, useEffect } from 'react'
import { Copy, Check, Gift, Users } from 'lucide-react'

interface ReferralData {
  referral_code: string
  total_referrals: number
  credits_earned: number
}

export default function ReferralSection() {
  const [data, setData]     = useState<ReferralData | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('/api/referral').then(r => r.json()).then(setData).catch(() => {})
  }, [])

  if (!data) return null

  const referralUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/register?ref=${data.referral_code}`

  const copy = () => {
    navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-white flex items-center gap-2">
        <Gift size={18} className="text-brand" /> Refer Friends
      </h2>
      <p className="text-sm text-gray-400">
        Share your link — you both get <span className="text-brand font-semibold">+5 free credits</span> when they sign up.
      </p>

      {/* Stats */}
      {data.total_referrals > 0 && (
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1.5 text-gray-400">
            <Users size={13} /> {data.total_referrals} referrals
          </span>
          <span className="text-brand font-semibold">+{data.credits_earned} credits earned</span>
        </div>
      )}

      {/* Referral link */}
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-gray-800/60 border border-gray-700 rounded-lg px-3 py-2 text-xs text-gray-400 font-mono truncate">
          {referralUrl}
        </div>
        <button onClick={copy}
          className="p-2 rounded-lg border border-gray-700 hover:border-brand/50 text-gray-500 hover:text-brand transition-colors shrink-0">
          {copied ? <Check size={15} className="text-green-400" /> : <Copy size={15} />}
        </button>
      </div>
    </div>
  )
}
