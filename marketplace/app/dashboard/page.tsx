"use client"
import { useState } from "react"
import Navbar from "@/components/Navbar"
import UpgradeButton from "@/components/UpgradeButton"
import PlanBadge from "@/components/PlanBadge"
import { ShoppingBag, Plus, Package, ShoppingCart } from "lucide-react"
import useSWR from "swr"
import Link from "next/link"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function MarketplaceDashboardPage() {
  const { data: sub } = useSWR("/api/me/subscription?service=marketplace", fetcher)
  const { data: myListings, mutate: refreshListings } = useSWR("/api/marketplace/my-listings", fetcher)
  const { data: myOrders  } = useSWR("/api/marketplace/my-orders",   fetcher)
  const plan = sub?.plan ?? "free"

  const [tab, setTab] = useState<"listings"|"orders"|"new">("listings")

  // New listing form
  const [title,    setTitle   ] = useState("")
  const [desc,     setDesc    ] = useState("")
  const [type,     setType    ] = useState("prompt")
  const [content,  setContent ] = useState("")
  const [endpoint, setEndpoint] = useState("")
  const [price,    setPrice   ] = useState("5")
  const [currency, setCurrency] = useState("usd")
  const [busy,     setBusy    ] = useState(false)
  const [error,    setError   ] = useState("")

  async function createListing() {
    setBusy(true); setError("")
    try {
      const res = await fetch("/api/marketplace/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, description: desc, listing_type: type,
          content: type === "prompt" ? content : undefined,
          endpoint: type === "agent" ? endpoint : undefined,
          price: parseFloat(price), currency,
        }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setTitle(""); setDesc(""); setContent(""); setEndpoint(""); setPrice("5")
      setTab("listings"); refreshListings()
    } catch (e: any) { setError(e.message) }
    finally { setBusy(false) }
  }

  const statusColor: Record<string, string> = {
    awaiting_payment: "text-yellow-400",
    pending:          "text-blue-400",
    completed:        "text-green-400",
    refunded:         "text-red-400",
  }

  return (
    <div className="flex-1 flex flex-col">
      <Navbar title="Marketplace" />
      <main className="p-6 flex-1 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} className="text-indigo-400" />
            <PlanBadge plan={plan} />
          </div>
          <div className="flex items-center gap-3">
            <Link href="/marketplace" className="text-sm text-indigo-400 hover:underline">Browse catalog →</Link>
            <UpgradeButton service="marketplace" currentPlan={plan} />
          </div>
        </div>

        <div className="flex gap-2 border-b border-zinc-800 pb-2">
          {(["listings","orders","new"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${tab===t ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-white"}`}>
              {t === "listings" ? "My Listings" : t === "orders" ? "My Orders" : "New Listing"}
            </button>
          ))}
        </div>

        {/* My Listings */}
        {tab === "listings" && (
          <div className="space-y-3">
            {(myListings?.listings ?? []).length === 0 && (
              <p className="text-zinc-500 text-sm">No listings yet. Create one in the "New Listing" tab.</p>
            )}
            {(myListings?.listings ?? []).map((l: any) => (
              <div key={l.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">{l.title}</p>
                  <p className="text-xs text-zinc-500">{l.listing_type} · ${l.price} {l.currency}</p>
                </div>
                <span className={`text-xs font-semibold uppercase ${l.is_active ? "text-green-400" : "text-zinc-500"}`}>
                  {l.is_active ? "active" : "inactive"}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* My Orders */}
        {tab === "orders" && (
          <div className="space-y-3">
            {(myOrders?.orders ?? []).length === 0 && (
              <p className="text-zinc-500 text-sm">No purchases yet. <Link href="/marketplace" className="text-indigo-400 hover:underline">Browse the catalog.</Link></p>
            )}
            {(myOrders?.orders ?? []).map((o: any) => (
              <div key={o.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-white">{o.listing?.title ?? o.listing_id}</p>
                  <span className={`text-xs font-semibold uppercase ${statusColor[o.status] ?? "text-zinc-400"}`}>{o.status}</span>
                </div>
                <p className="text-xs text-zinc-500">${o.amount} {o.currency}</p>
                {o.status === "pending" && (
                  <div className="mt-3 flex gap-2">
                    <Link href={`/marketplace/order/${o.id}`}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded text-xs text-white transition-colors">
                      View order
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* New Listing */}
        {tab === "new" && (
          <div className="space-y-3 max-w-lg">
            <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
            <textarea placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} rows={3}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 resize-none focus:outline-none focus:border-indigo-500" />
            <select value={type} onChange={e => setType(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none">
              <option value="prompt">Prompt</option>
              <option value="agent">Agent (endpoint)</option>
            </select>
            {type === "prompt" ? (
              <textarea placeholder="Prompt content" value={content} onChange={e => setContent(e.target.value)} rows={6}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm font-mono text-zinc-200 resize-none focus:outline-none focus:border-indigo-500" />
            ) : (
              <input placeholder="Agent endpoint URL" value={endpoint} onChange={e => setEndpoint(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
            )}
            <div className="flex gap-2">
              <input type="number" min="1" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)}
                className="w-28 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" />
              <select value={currency} onChange={e => setCurrency(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none">
                <option value="usd">USD</option>
                <option value="btc">BTC</option>
                <option value="eth">ETH</option>
              </select>
            </div>
            <button onClick={createListing} disabled={busy || \!title || \!desc || (type==="prompt" ? \!content : \!endpoint)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors">
              <Plus size={14} /> {busy ? "Creating…" : "Create Listing"}
            </button>
            {error && <p className="text-sm text-red-400">{error}</p>}
          </div>
        )}
      </main>
    </div>
  )
}
