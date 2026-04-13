'use client'
import { useState, useRef } from 'react'
import { Loader2, Sparkles, AlertCircle } from 'lucide-react'

const PLATFORMS = [
  { id: 'amazon', label: 'Amazon' },
  { id: 'shopify', label: 'Shopify' },
  { id: 'etsy', label: 'Etsy' },
  { id: 'ebay', label: 'eBay' },
  { id: 'wildberries', label: 'Wildberries' },
  { id: 'general', label: 'General' }
]

const LANGUAGES = [
  { id: 'English', label: 'English' },
  { id: 'Russian', label: 'Русский' },
  { id: 'German', label: 'Deutsch' },
  { id: 'French', label: 'Français' },
  { id: 'Spanish', label: 'Español' },
  { id: 'Chinese', label: '中文' },
  { id: 'Japanese', label: '日本語' },
  { id: 'Arabic', label: 'العربية' }
]

interface Props {
  onResult: (data: any, creditsLeft: number) => void
  onNoCredits: () => void
}

export default function GenerateForm({ onResult, onNoCredits }: Props) {
  const [platform, setPlatform] = useState('amazon')
  const [language, setLanguage] = useState('English')
  const [loading, setLoading] = useState(false)
  const [progressMsg, setProgressMsg] = useState('')
  const [error, setError] = useState('')
  const [input, setInput] = useState({
    product_name: '',
    category: '',
    key_features: '',
    target_audience: '',
    price_range: ''
  })
  const abortRef = useRef<AbortController | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setProgressMsg('Connecting...')

    const abort = new AbortController()
    abortRef.current = abort

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, language, input }),
        signal: abort.signal
      })

      // Не-SSE ответы (401, 402, 400 и т.д.) — обрабатываем как JSON
      if (!res.ok || res.headers.get('Content-Type')?.includes('application/json')) {
        if (res.status === 402) { onNoCredits(); return }
        const data = await res.json()
        throw new Error(data.error || `HTTP ${res.status}`)
      }

      // SSE поток
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        // Оставляем последнюю незавершённую строку в буфере
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          let event: any
          try { event = JSON.parse(line.slice(6)) } catch { continue }

          if (event.type === 'status' || event.type === 'heartbeat') {
            setProgressMsg(event.message ?? 'Processing...')
          } else if (event.type === 'result') {
            onResult(event.output, event.credits_left)
            return
          } else if (event.type === 'error') {
            throw new Error(event.error)
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return // пользователь отменил
      setError(err.message || 'Unknown error')
    } finally {
      setLoading(false)
      setProgressMsg('')
      abortRef.current = null
    }
  }

  const handleCancel = () => {
    abortRef.current?.abort()
    setLoading(false)
    setProgressMsg('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Platform */}
      <div>
        <label className="label">Platform</label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {PLATFORMS.map(p => (
            <button
              key={p.id} type="button"
              onClick={() => setPlatform(p.id)}
              className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                platform === p.id
                  ? 'border-brand bg-brand/10 text-brand'
                  : 'border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      <div>
        <label className="label">Output Language</label>
        <select
          value={language}
          onChange={e => setLanguage(e.target.value)}
          className="input"
        >
          {LANGUAGES.map(l => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Product Name *</label>
          <input
            required className="input"
            placeholder="e.g. Wireless Bluetooth Earbuds"
            value={input.product_name}
            onChange={e => setInput({ ...input, product_name: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Category *</label>
          <input
            required className="input"
            placeholder="e.g. Electronics / Audio"
            value={input.category}
            onChange={e => setInput({ ...input, category: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Key Features *</label>
          <textarea
            required rows={3} className="input resize-none"
            placeholder="List the main features, e.g.: Active noise cancellation, 30h battery, IPX5 waterproof, quick charge..."
            value={input.key_features}
            onChange={e => setInput({ ...input, key_features: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Target Audience</label>
          <input
            className="input"
            placeholder="e.g. Fitness enthusiasts, professionals"
            value={input.target_audience}
            onChange={e => setInput({ ...input, target_audience: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Price Range</label>
          <input
            className="input"
            placeholder="e.g. $49-79 (mid-range)"
            value={input.price_range}
            onChange={e => setInput({ ...input, price_range: e.target.value })}
          />
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Submit / progress */}
      {loading ? (
        <div className="space-y-3">
          {/* Progress bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
            <div className="h-full animate-progress rounded-full bg-brand" />
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-gray-400">
              <Loader2 size={14} className="animate-spin" />
              {progressMsg || 'Processing...'}
            </span>
            <button
              type="button"
              onClick={handleCancel}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 py-3">
          <Sparkles size={18} /> Generate Listing (1 credit)
        </button>
      )}
    </form>
  )
}
