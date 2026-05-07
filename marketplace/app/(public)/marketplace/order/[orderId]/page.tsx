"use client"
import { useState, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { CheckCircle, XCircle, Play, RefreshCw, Clock } from "lucide-react"

type OrderStatus = "awaiting_payment" | "pending" | "completed" | "refunded"

const STATUS_ICON: Record<OrderStatus, React.ReactNode> = {
  awaiting_payment: <Clock    size={32} className="text-yellow-400" />,
  pending:          <RefreshCw size={32} className="text-blue-400"  />,
  completed:        <CheckCircle size={32} className="text-green-400" />,
  refunded:         <XCircle  size={32} className="text-red-400"    />,
}

const STATUS_MSG: Record<OrderStatus, string> = {
  awaiting_payment: "Waiting for payment…",
  pending:          "Payment confirmed — ready to execute.",
  completed:        "Order completed.",
  refunded:         "Order refunded.",
}

export default function OrderPage() {
  const { orderId }  = useParams<{ orderId: string }>()
  const searchParams = useSearchParams()
  const isBuy        = searchParams.get("buy") === "1"

  const [order,      setOrder     ] = useState<any>(null)
  const [invoiceUrl, setInvoiceUrl] = useState("")
  const [loading,    setLoading   ] = useState(true)
  const [actionBusy, setActionBusy] = useState(false)
  const [execResult, setExecResult] = useState<any>(null)
  const [input,      setInput     ] = useState("")
  const [error,      setError     ] = useState("")

  // If redirected from catalog with ?buy=1, this is the listing ID, not order ID — create order first
  useEffect(() => {
    if (isBuy) {
      fetch(`/api/marketplace/buy/${orderId}`, { method: "POST" })
        .then(r => r.json())
        .then(d => {
          if (d.invoiceUrl) setInvoiceUrl(d.invoiceUrl)
          if (d.orderId) loadOrder(d.orderId)
          else setLoading(false)
        })
    } else {
      loadOrder(orderId)
    }
  }, [orderId])

  function loadOrder(id: string) {
    setLoading(true)
    // Poll via my-orders filtered by id
    fetch("/api/marketplace/my-orders")
      .then(r => r.json())
      .then(d => {
        const o = (d.orders ?? []).find((x: any) => x.id === id)
        if (o) setOrder(o)
        setLoading(false)
      })
  }

  async function execute() {
    setActionBusy(true); setError("")
    try {
      const res  = await fetch(`/api/marketplace/execute/${order.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setExecResult(data.result)
    } catch (e: any) { setError(e.message) }
    finally { setActionBusy(false) }
  }

  async function confirm() {
    setActionBusy(true); setError("")
    try {
      const res  = await fetch(`/api/marketplace/confirm/${order.id}`, { method: "POST" })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setOrder((prev: any) => ({ ...prev, status: "completed" }))
    } catch (e: any) { setError(e.message) }
    finally { setActionBusy(false) }
  }

  async function refund() {
    if (\!confirm("Request a refund?")) return
    setActionBusy(true); setError("")
    try {
      const res  = await fetch(`/api/marketplace/refund/${order.id}`, { method: "POST" })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setOrder((prev: any) => ({ ...prev, status: "refunded" }))
    } catch (e: any) { setError(e.message) }
    finally { setActionBusy(false) }
  }

  if (loading) return <div className="p-10 text-zinc-400 text-sm">Loading order…</div>

  const status = order?.status as OrderStatus ?? "awaiting_payment"

  return (
    <main className="max-w-xl mx-auto px-6 py-16 space-y-8">
      <div className="text-center space-y-3">
        {STATUS_ICON[status]}
        <h1 className="text-2xl font-bold text-white">{STATUS_MSG[status]}</h1>
        {order && <p className="text-zinc-400 text-sm">{order.listing?.title ?? "Item"} · ${order.amount} {order.currency}</p>}
      </div>

      {invoiceUrl && status === "awaiting_payment" && (
        <a href={invoiceUrl} target="_blank"
          className="block w-full text-center py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-medium transition-colors">
          Pay with crypto →
        </a>
      )}

      {status === "pending" && (
        <div className="space-y-4">
          {order?.listing?.listing_type === "prompt" && (
            <>
              <textarea placeholder="Input for the prompt…" value={input} onChange={e => setInput(e.target.value)}
                rows={4} className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-sm text-zinc-200 resize-none focus:outline-none focus:border-indigo-500" />
              <button onClick={execute} disabled={actionBusy}
                className="inline-flex items-center gap-2 w-full justify-center py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors">
                <Play size={14} /> {actionBusy ? "Executing…" : "Execute prompt"}
              </button>
            </>
          )}

          {execResult && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <p className="text-xs text-zinc-500 mb-2">Result:</p>
              <pre className="text-sm text-zinc-200 whitespace-pre-wrap">{typeof execResult === "string" ? execResult : JSON.stringify(execResult, null, 2)}</pre>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={confirm} disabled={actionBusy}
              className="flex-1 py-2.5 bg-green-700 hover:bg-green-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors">
              {actionBusy ? "…" : "Confirm & complete"}
            </button>
            <button onClick={refund} disabled={actionBusy}
              className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 rounded-xl text-sm text-zinc-300 font-medium transition-colors">
              Request refund
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-400 text-center">{error}</p>}
    </main>
  )
}
