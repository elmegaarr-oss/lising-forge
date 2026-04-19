'use client'
import { useState, useRef } from 'react'
import { Loader2, Sparkles, AlertCircle, Copy, Check } from 'lucide-react'

const PLATFORMS = ['amazon','shopify','etsy','ebay','wildberries','general']
const LANGUAGES = ['English','Russian','German','French','Spanish','Chinese','Japanese','Arabic']

const VARIANT_META: Record<string, { label: string; color: string; desc: string }> = {
  technical: { label: 'Technical', color: 'text-blue-400 border-blue-400/30 bg-blue-400/5', desc: 'Specs-first, features-heavy, engineer mindset' },
  lifestyle:  { label: 'Lifestyle', color: 'text-purple-400 border-purple-400/30 bg-purple-400/5', desc: 'Emotion-driven, aspirational, story-telling' },
  value:      { label: 'Value', color: 'text-green-400 border-green-400/30 bg-green-400/5', desc: 'Price/quality ratio, savings, ROI-focused' },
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

function VariantCard({ variantKey, data }: { variantKey: string; data: Record<string, any> }) {
  const meta = VARIANT_META[variantKey] ?? { label: variantKey, color: 'text-gray-400 border-gray-700 bg-gray-800/30', desc: '' }
  const fullText = Object.entries(data)
    .map(([k, v]) => `${k.toUpperCase().replace(/_/g,' ')}\n${Array.isArray(v) ? v.join('\n') : v}`)
    .join('\n\n')

  return (
    <div className={`card border ${meta.color} space-y-3`}>
      <div className="flex items-center justify-between">
        <div>
          <span className={`text-xs font-bold uppercase tracking-wider ${meta.color.split(' ')[0]}`}>{meta.label}</span>
          <p className="text-xs text-gray-500 mt-0.5">{meta.desc}</p>
        </div>
        <CopyBtn text={fullText} />
      </div>
      {Object.entries(data).map(([k, v]) => (
        <div key={k} className="space-y-1">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{k.replace(/_/g,' ')}</p>
          {Array.isArray(v) ? (
            <ul className="space-y-1">
              {(v as string[]).map((item, i) => (
                <li key={i} className="text-sm text-gray-300 flex gap-2">
                  <span className="text-gray-600 shrink-0">•</span> {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-300 leading-relaxed">{String(v)}</p>
          )}
        </div>
      ))}
    </div>
  )
}

export default function ABVariantsClient({ initialCredits }: { initialCredits: number }) {
  const [platform, setPlatform]       = useState('amazon')
  const [language, setLanguage]       = useState('English')
  const [productName, setProductName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading]         = useState(false)
  const [progress, setProgress]       = useState('')
  const [error, setError]             = useState('')
  const [variants, setVariants]       = useState<Record<string, any> | null>(null)
  const [credits, setCredits]         = useState(initialCredits)
  const abortRef = useRef<AbortController | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productName.trim()) { setError('Product name is required.'); return }
    setLoading(true); setError(''); setProgress('Starting…'); setVariants(null)
    const abort = new AbortController()
    abortRef.current = abort
    try {
      const res = await fetch('/api/ab-variants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, language, input: { product_name: productName, description } }),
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
          else if (ev.type === 'result') { setVariants(ev.output); setCredits(ev.credits_left); return }
          else if (ev.type === 'error') { throw new Error(ev.error) }
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') setError(e.message)
    } finally { setLoading(false); setProgress('') }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">Platform</label>
            <select value={platform} onChange={e => setPlatform(e.target.value)}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand">
              {PLATFORMS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">Language</label>
            <select value={language} onChange={e => setLanguage(e.target.value)}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand">
              {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">Product name <span className="text-red-500">*</span></label>
          <input value={productName} onChange={e => setProductName(e.target.value)}
            placeholder="E.g. Bamboo Cutting Board with Juice Groove"
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">Short description (optional)</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
            placeholder="Main features, materials, target audience, key benefits…"
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand resize-y" />
        </div>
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
          {loading ? <><Loader2 size={15} className="animate-spin" /> {progress || 'Generating…'}</> : <><Sparkles size={15} /> Generate 3 Variants (2 credits)</>}
        </button>
      </div>

      {variants && (
        <div className="space-y-4">
          <h2 className="text-white font-semibold">Your 3 Listing Variants</h2>
          <p className="text-xs text-gray-500">Test each variant in your store. Track CTR and conversion rate to find your winner.</p>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {Object.entries(variants).map(([key, data]) => (
              <VariantCard key={key} variantKey={key} data={data as Record<string, any>} />
            ))}
          </div>
        </div>
      )}
    </form>
  )
}
