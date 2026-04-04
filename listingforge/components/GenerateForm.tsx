'use client'
import { useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'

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
  const [input, setInput] = useState({
    product_name: '',
    category: '',
    key_features: '',
    target_audience: '',
    price_range: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, language, input })
      })
      if (res.status === 402) { onNoCredits(); return }
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      onResult(data.output, data.credits_left)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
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

      <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
        {loading ? (
          <><Loader2 size={18} className="animate-spin" /> Generating...</>
        ) : (
          <><Sparkles size={18} /> Generate Listing (1 credit)</>
        )}
      </button>
    </form>
  )
}
