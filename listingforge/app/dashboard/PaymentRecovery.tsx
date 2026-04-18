'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// Silently checks for any payments that completed while the modal was closed.
// Runs once on dashboard mount, recovers credits if webhook was missed.
export default function PaymentRecovery() {
  const router = useRouter()

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch('/api/payments/recover', { method: 'POST' })
        if (!res.ok) return
        const { recovered } = await res.json()
        if (recovered > 0) {
          console.log('[recovery] recovered', recovered, 'payment(s), refreshing')
          router.refresh()
        }
      } catch {}
    }
    // Small delay so dashboard renders first
    const t = setTimeout(run, 2000)
    return () => clearTimeout(t)
  }, [router])

  return null
}
