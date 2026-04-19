'use client'
import { useState, useRef } from 'react'
import { Loader2, Zap, AlertCircle, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'

const LANGUAGES = ['English','Russian','German','French','Spanish','Chinese','Japanese','Arabic']

const PLATFORM_META: Record<string, { label: string; emoji: string; color: string }> = {
  amazon:       { label: 'Amazon',       emoji: '📦', color: 'border-orange-400/30 bg-orange-400/5' },
  shopify:      { label: 'Shopify',      emoji: '🛍️', color: 'border-green-400/30 bg-green-400/5' },
  etsy:         { label: 'Etsy',         emoji: '🎨', color: 'border-red-400/30 bg-red-400/5' },
  ebay:         { label: 'eBay',         emoji: '🔨', color: 'border-blue-400/30 bg-blue-400/5' },
  wildberries:  { label: 'Wildberries',  emoji: '🫐', color: 'border-purple-400/30 bg-purple-400/5' },
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <button onClick={copy} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border border-gray-700 text-gray-400 hover:border-brand hover:text-brand transition-colors">
      {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
    </button>
  )
}

function PlatformCard({ id, data, error }: { id: string; data?: Record<string, any>; error?: string }) {
  const [open, setOpen] = useState(true)
  const meta = PLATFORM_META[id] ?? { label: id, emoji: '🏪', color: 'border-gray-700' }

  const fullText = data ? Object.entries(data)
    .map(([k, v]) => `${k.toUpperCase().replace(/_/g,' ')}\n${Array.isArray(v) ? v.join('\n') : v}`)
    .join('\n\n') : ''

  return (
    <div className={`card border ${meta.color} space-y-3`}>
      <div className="flex items-center justify-between gap-2 cursor-pointer" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-2">
          <span className="text-lg">{meta.emoji}</span>
          <span className="font-semibold text-white text-sm">{meta.label}</span>
          {error && <span className="text-xs text-red-400 bg-red-900/20 px-2 py-0.5 rounded-full">failed</span>}
          {data && <span className="text-xs text-green-400 bg-green-900/20 px-2 py-0.5 rounded-full">ready</span>}
        </div>
        <div className="flex items-center gap-2">
          {data && <CopyBtn text={fullText} />}
          {open ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
        </div>
      </div>

      {open && error && (
        <p className="text-sm text-red-400 bg-red-900/10 rounded-lg px-3 py-2">{error}</p>
      )}

      {open && data && (
        <div className="space-y-3">
          {Object.entries(data).map(([k, v]) => (
            <div key={k}>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{k.replace(/_/g,' ')}</p>
              {Array.isArray(v) ? (
                <ul className="space-y-1">
                  {(v as string[]).map((item, i) => (
                    <li key={i} className="text-sm text-gray-300 flex gap-2"><span className="text-gray-600 shrink-0">•</span>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-300 leading-relaxed">{String(v)}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function AllPlatformsClient({ initialCredits }: { initialCredits: number }) {
  const [language, setLanguage]       = useState('English')
  const [productName, setProductName] = useState('')
  const [description, setDescription] = useState('')
  const [keywords, setKeywords]       = useState('')
  const [loading, setLoading]         = useState(false)
  const [progress, setProgress]       = useState('')
  const [error, setError]             = useState('')
  const [results, setResults]         = useState<Record<string, { data?: any; error?: string }> | null>(null)
  const [credits, setCredits]         = useState(initialCredits)
  const abortRef = useRef<AbortController | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productName.trim()) { setError('Product name is required.'); return }
    setLoading(true); setError(''); setProgress('Starting…'); setResults(null)
    const abort = new AbortController()
    abortRef.current = abort
    try {
      const res = await fetch('/api/generate-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, input: { product_name: productName, description, keywords } }),
        signal: abort.signal,
      })
      if (res.status === 402) { setError('Not enough credits.'); return }
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || `HTTP ${res.status}`) }
      const reader = res.body!.getReader()
      const dec = new TextDecoder()
      let buf = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += dec.decode(value, { stream: true })
        const lines = buf.split('\n'); buf = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          let ev: any
          try { ev = JSON.parse(line.slice(6)) } catch { continue }
          if (ev.type === 'status') setProgress(ev.message ?? '')
          else if (ev.type === 'result') { setResults(ev.output); setCredits(ev.credits_left); return }
          else if (ev.type === 'error') { throw new Error(ev.error) }
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') setError(e.message)
    } finally { setLoading(false); setProgress('') }
  }

  const platformOrder = ['amazon','shopify','etsy','ebay','wildberries']

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">Language</label>
          <select value={language} onChange={e => setLanguage(e.target.value)}
            className="bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand">
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">Product name <span className="text-red-500">*</span></label>
          <input value={productName} onChange={e => setProductName(e.target.value)}
            placeholder="E.g. Premium Yoga Mat 6mm Non-Slip"
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">Description / key features (optional)</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
            placeholder="Material, size, colour, target audience, main benefits…"
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand resize-y" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">Keywords to include (optional, comma-separated)</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)}
            placeholder="yoga mat, non-slip, eco-friendly, 6mm, thick…"
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand" />
        </div>
      </div>

      <div className="flex items-center gap-3 bg-brand/5 border border-brand/20 rounded-lg px-4 py-3">
        <div className="flex gap-1 text-lg">📦🛍️🎨🔨🫐</div>
        <p className="text-sm text-gray-300">Generates listings for <strong className="text-white">5 platforms</strong> simultaneously in parallel.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-400">
          <AlertCircle size={15} /> {error}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <span className="text-xs text-gray-500">{credits} credits remaining</span>
        <button type="submit" disabled={loading}
          className="btn-primary flex items-center gap-2 py-2.5 px-6 disabled:opacity-60">
          {loading ? <><Loader2 size={15} className="animate-spin" /> {progress || 'Generating all 5…'}</> : <><Zap size={15} /> Generate All 5 Platforms (3 credits)</>}
        </button>
      </div>

      {results && (
        <div className="space-y-4">
          <h2 className="text-white font-semibold">Your 5 Platform Listings</h2>
          {platformOrder.map(id => (
            <PlatformCard key={id} id={id} data={results[id]?.data} error={results[id]?.error} />
          ))}
        </div>
      )}
    </form>
  )
}
