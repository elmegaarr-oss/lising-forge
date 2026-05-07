"use client"
import { useState } from "react"
import { Zap } from "lucide-react"

interface UpgradeButtonProps {
  service: string
  currentPlan: string
}

const PLANS = ["pro", "enterprise"]

export default function UpgradeButton({ service, currentPlan }: UpgradeButtonProps) {
  const [loading, setLoading] = useState(false)
  const [error,   setError  ] = useState("")

  if (currentPlan === "enterprise") return null

  const targetPlan = currentPlan === "free" ? "pro" : "enterprise"

  async function upgrade() {
    setLoading(true)
    setError("")
    try {
      const res  = await fetch("/api/payments/create-subscription", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ service, plan: targetPlan }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error ?? "Failed")
      window.open(data.invoiceUrl, "_blank")
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={upgrade}
        disabled={loading}
        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <Zap size={14} />
        {loading ? "Creating invoice…" : `Upgrade to ${targetPlan}`}
      </button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}
