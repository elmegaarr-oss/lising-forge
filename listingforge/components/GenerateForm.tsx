'use client'
import { useState, useRef, useCallback, useEffect } from 'react'
import { Loader2, Sparkles, AlertCircle, Upload, X, ImageIcon, Type } from 'lucide-react'

function loadPref(key: string, fallback: string): string {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
}
function savePref(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch {}
}

const PLATFORMS = [
  { id: 'amazon',      label: 'Amazon' },
  { id: 'shopify',     label: 'Shopify' },
  { id: 'etsy',        label: 'Etsy' },
  { id: 'ebay',        label: 'eBay' },
  { id: 'wildberries', label: 'Wildberries' },
  { id: 'general',     label: 'General' },
]
const LANGUAGES = [
  { id: 'English',  label: 'English' },
  { id: 'Russian',  label: 'Russian' },
  { id: 'German',   label: 'German' },
  { id: 'French',   label: 'French' },
  { id: 'Spanish',  label: 'Spanish' },
  { id: 'Chinese',  label: 'Chinese' },
  { id: 'Japanese', label: 'Japanese' },
  { id: 'Arabic',   label: 'Arabic' },
]
const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'casual',       label: 'Casual' },
  { id: 'luxury',       label: 'Luxury' },
  { id: 'playful',      label: 'Playful' },
]
const CONDITIONS = [
  { id: '',             label: '— not specified —' },
  { id: 'new',          label: 'New' },
  { id: 'like new',     label: 'Like New' },
  { id: 'refurbished',  label: 'Refurbished' },
  { id: 'used',         label: 'Used' },
  { id: 'for parts',    label: 'For Parts' },
]

interface Props {
  onResult: (data: any, creditsLeft: number) => void
  onNoCredits: () => void
  onPlatformChange?: (platform: string) => void
}

export default function GenerateForm({ onResult, onNoCredits, onPlatformChange }: Props) {
  const [mode, setMode]         = useState<'text' | 'image'>('text')
  const [platform, setPlatform] = useState(() => loadPref('lf_platform', 'amazon'))
  const [language, setLanguage] = useState(() => loadPref('lf_language', 'English'))
  const [loading, setLoading]   = useState(false)
  const [progressMsg, setProgressMsg] = useState('')
  const [error, setError]       = useState('')
  const [imageFile, setImageFile]       = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [dragOver, setDragOver] = useState(false)
  const [input, setInput] = useState({
    product_name:      '',
    brand_name:        '',
    category:          '',
    key_features:      '',
    usp:               '',
    target_audience:   '',
    price_range:       '',
    certifications:    '',
    package_contents:  '',
    product_condition: '',
    tone:              'professional',
  })
  const abortRef  = useRef<AbortController | null>(null)

  // Sync initial platform to parent
  useEffect(() => { onPlatformChange?.(platform) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const fileInput = useRef<HTMLInputElement>(null)

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setInput(prev => ({ ...prev, [k]: e.target.value }))

  const handleImage = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) { setError('Only image files are supported'); return }
    if (file.size > 8 * 1024 * 1024) { setError('Image must be smaller than 8 MB'); return }
    setError('')
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }, [])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleImage(file)
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview('')
    if (fileInput.current) fileInput.current.value = ''
  }

  const toBase64 = (file: File): Promise<{ base64: string; mediaType: string }> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const dataUrl = reader.result as string
        const [header, base64] = dataUrl.split(',')
        const mediaType = header.replace('data:', '').replace(';base64', '')
        resolve({ base64, mediaType })
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'image' && !imageFile) { setError('Please upload a product photo'); return }

    setLoading(true)
    setError('')
    setProgressMsg(mode === 'image' ? 'Preparing image...' : 'Connecting...')

    const abort = new AbortController()
    abortRef.current = abort

    try {
      let body: any = { platform, language, input }

      if (mode === 'image' && imageFile) {
        const { base64, mediaType } = await toBase64(imageFile)
        body = { platform, language, input, imageBase64: base64, imageMediaType: mediaType }
      }

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: abort.signal,
      })

      if (!res.ok || res.headers.get('Content-Type')?.includes('application/json')) {
        if (res.status === 402) { onNoCredits(); return }
        const data = await res.json()
        throw new Error(data.error || `HTTP ${res.status}`)
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          let event: any
          try { event = JSON.parse(line.slice(6)) } catch { continue }
          if (event.type === 'status' || event.type === 'heartbeat') {
            setProgressMsg(event.message ?? 'Processing...')
          } else if (event.type === 'progress') {
            setProgressMsg(`Generating... (${event.tokens} tokens)`)
          } else if (event.type === 'result') {
            onResult(event.output, event.credits_left)
            return
          } else if (event.type === 'error') {
            throw new Error(event.error)
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return
      setError(err.message || 'Unknown error')
    } finally {
      setLoading(false)
      setProgressMsg('')
      abortRef.current = null
    }
  }

  const creditCost = mode === 'image' ? 2 : 1

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Mode toggle */}
      <div className="flex rounded-lg border border-gray-700 p-1 gap-1">
        {([['text', Type, 'By Description', '1 credit'], ['image', ImageIcon, 'By Photo', '2 credits']] as const).map(
          ([m, Icon, label, cost]) => (
            <button key={m} type="button" onClick={() => { setMode(m as any); setError('') }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === m
                  ? 'bg-brand text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}>
              <Icon size={15} />
              {label}
              <span className={`text-xs px-1.5 py-0.5 rounded ${mode === m ? 'bg-white/20' : 'bg-gray-700'}`}>
                {cost}
              </span>
            </button>
          )
        )}
      </div>

      {/* Platform */}
      <div>
        <label className="label">Platform</label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {PLATFORMS.map(p => (
            <button key={p.id} type="button"
              onClick={() => { setPlatform(p.id); savePref('lf_platform', p.id); onPlatformChange?.(p.id) }}
              className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                platform === p.id
                  ? 'border-brand bg-brand/10 text-brand'
                  : 'border-gray-700 text-gray-400 hover:border-gray-600'
              }`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Language + Tone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Output Language</label>
          <select value={language} onChange={e => { setLanguage(e.target.value); savePref('lf_language', e.target.value) }} className="input">
            {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Tone</label>
          <select value={input.tone} onChange={set('tone')} className="input">
            {TONES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>
      </div>

      {/* IMAGE MODE */}
      {mode === 'image' && (
        <div className="space-y-4">
          {!imagePreview ? (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileInput.current?.click()}
              className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed cursor-pointer transition-colors py-12 ${
                dragOver ? 'border-brand bg-brand/5' : 'border-gray-700 hover:border-gray-500'
              }`}>
              <Upload size={32} className="text-gray-500" />
              <div className="text-center">
                <p className="text-sm text-gray-300 font-medium">Drop product photo here</p>
                <p className="text-xs text-gray-500 mt-1">JPEG, PNG, WEBP — max 8 MB</p>
              </div>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp"
                className="hidden" onChange={e => e.target.files?.[0] && handleImage(e.target.files[0])} />
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-gray-700">
              <img src={imagePreview} alt="Product" className="w-full max-h-64 object-contain bg-gray-900" />
              <button type="button" onClick={removeImage}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-gray-900/80 hover:bg-gray-800 text-gray-300 transition-colors">
                <X size={16} />
              </button>
            </div>
          )}

          {/* Optional fields for image mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Brand Name <span className="text-gray-500 text-xs">(optional)</span></label>
              <input className="input" placeholder="e.g. SoundMax" value={input.brand_name} onChange={set('brand_name')} />
            </div>
            <div>
              <label className="label">Product Condition <span className="text-gray-500 text-xs">(optional)</span></label>
              <select className="input" value={input.product_condition} onChange={set('product_condition')}>
                {CONDITIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Extra Notes <span className="text-gray-500 text-xs">(optional)</span></label>
              <input className="input" placeholder="e.g. handmade, limited edition" value={input.usp} onChange={set('usp')} />
            </div>
            <div>
              <label className="label">Certifications <span className="text-gray-500 text-xs">(optional)</span></label>
              <input className="input" placeholder="e.g. CE, RoHS, FDA approved" value={input.certifications} onChange={set('certifications')} />
            </div>
          </div>
        </div>
      )}

      {/* TEXT MODE */}
      {mode === 'text' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Product Name *</label>
            <input required className="input" placeholder="e.g. Wireless Bluetooth Earbuds"
              value={input.product_name} onChange={set('product_name')} />
          </div>
          <div>
            <label className="label">Brand Name</label>
            <input className="input" placeholder="e.g. SoundMax"
              value={input.brand_name} onChange={set('brand_name')} />
          </div>
          <div>
            <label className="label">Category *</label>
            <input required className="input" placeholder="e.g. Electronics / Audio"
              value={input.category} onChange={set('category')} />
          </div>
          <div>
            <label className="label">Price Range</label>
            <input className="input" placeholder="e.g. $49-79 (mid-range)"
              value={input.price_range} onChange={set('price_range')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Key Features *</label>
            <textarea required rows={3} className="input resize-none"
              placeholder="e.g. Active noise cancellation, 30h battery, IPX5 waterproof, quick charge"
              value={input.key_features} onChange={set('key_features')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">
              Unique Selling Point
              <span className="ml-1 text-xs text-gray-500">(what makes it stand out)</span>
            </label>
            <input className="input" placeholder="e.g. Only earbuds with 40h battery + multipoint for 3 devices"
              value={input.usp} onChange={set('usp')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Target Audience</label>
            <input className="input" placeholder="e.g. Remote workers, gym-goers aged 25-40"
              value={input.target_audience} onChange={set('target_audience')} />
          </div>
          <div>
            <label className="label">Product Condition</label>
            <select className="input" value={input.product_condition} onChange={set('product_condition')}>
              {CONDITIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">
              Certifications
              <span className="ml-1 text-xs text-gray-500">(optional)</span>
            </label>
            <input className="input" placeholder="e.g. CE, RoHS, FDA approved"
              value={input.certifications} onChange={set('certifications')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">
              Package Contents
              <span className="ml-1 text-xs text-gray-500">(optional)</span>
            </label>
            <input className="input" placeholder="e.g. 1x earbuds, 1x charging case, 3x ear tips, USB-C cable"
              value={input.package_contents} onChange={set('package_contents')} />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Submit */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
            <div className="h-full animate-progress rounded-full bg-brand" />
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-gray-400">
              <Loader2 size={14} className="animate-spin" />
              {progressMsg || 'Processing...'}
            </span>
            <button type="button"
              onClick={() => { abortRef.current?.abort(); setLoading(false); setProgressMsg('') }}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 py-3">
          <Sparkles size={18} />
          Generate Listing ({creditCost} credit{creditCost > 1 ? 's' : ''})
        </button>
      )}
    </form>
  )
}
