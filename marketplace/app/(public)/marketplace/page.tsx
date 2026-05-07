"use client"
import { useState, useEffect } from "react"
import { Search, Star, Bot, FileText, ExternalLink } from "lucide-react"
import Link from "next/link"

export default function MarketplaceCatalogPage() {
  const [listings, setListings] = useState<any[]>([])
  const [search,   setSearch  ] = useState("")
  const [type,     setType    ] = useState("all")
  const [loading,  setLoading ] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set("q",    search)
    if (type \!== "all") params.set("type", type)
    fetch(`/api/marketplace/listings?${params}`)
      .then(r => r.json())
      .then(d => setListings(d.listings ?? []))
      .finally(() => setLoading(false))
  }, [search, type])

  const [previewing, setPreviewing] = useState<string | null>(null)
  const [previewOut,  setPreviewOut] = useState<Record<string, string>>({})

  async function preview(id: string, listingType: string) {
    setPreviewing(id)
    const input = listingType === "prompt"
      ? window.prompt("Test input for prompt preview:")
      : window.prompt("Agent input:")
    if (\!input) { setPreviewing(null); return }
    try {
      const res  = await fetch(`/api/marketplace/preview/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      })
      const data = await res.json()
      setPreviewOut(prev => ({ ...prev, [id]: data.output ?? data.error ?? JSON.stringify(data) }))
    } finally { setPreviewing(null) }
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Marketplace</h1>
        <p className="text-zinc-400">Browse and buy prompts & AI agents. Payments secured by crypto escrow.</p>
      </div>

      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            placeholder="Search listings…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select value={type} onChange={e => setType(e.target.value)}
          className="bg-zinc-900 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none">
          <option value="all">All types</option>
          <option value="prompt">Prompts</option>
          <option value="agent">Agents</option>
        </select>
      </div>

      {loading && <p className="text-zinc-500 text-sm">Loading…</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map(l => (
          <div key={l.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-zinc-800 rounded-lg">
                {l.listing_type === "agent" ? <Bot size={16} className="text-indigo-400" /> : <FileText size={16} className="text-green-400" />}
              </div>
              <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">{l.listing_type}</span>
            </div>
            <h3 className="font-semibold text-white mb-1">{l.title}</h3>
            <p className="text-zinc-400 text-sm flex-1 mb-4 line-clamp-3">{l.description}</p>

            {previewOut[l.id] && (
              <pre className="text-xs bg-zinc-800 rounded p-2 mb-3 text-green-400 overflow-x-auto max-h-24">{previewOut[l.id]}</pre>
            )}

            <div className="flex items-center justify-between mt-auto">
              <span className="text-white font-semibold">${l.price} <span className="text-xs text-zinc-500">{l.currency}</span></span>
              <div className="flex items-center gap-2">
                <button onClick={() => preview(l.id, l.listing_type)} disabled={previewing === l.id}
                  className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-xs text-zinc-300 transition-colors">
                  {previewing === l.id ? "…" : "Preview"}
                </button>
                <Link href={`/marketplace/order/${l.id}?buy=1`}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded text-xs text-white transition-colors">
                  Buy
                </Link>
              </div>
            </div>
          </div>
        ))}
        {\!loading && listings.length === 0 && (
          <p className="col-span-3 text-zinc-500 text-sm">No listings found.</p>
        )}
      </div>
    </main>
  )
}
