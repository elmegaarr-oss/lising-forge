'use client'
import { useState, useRef, useCallback, useEffect } from 'react'
import { Loader2, Sparkles, AlertCircle, Upload, X, ImageIcon, Type, Lock, Wand2, ChevronDown, ChevronUp, Settings2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'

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

function loadPref(key: string, fallback: string): string {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
}
function savePref(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch {}
}

interface Props {
  onResult: (data: any, creditsLeft: number) => void
  onNoCredits: () => void
  onPlatformChange?: (platform: string) => void
  onRateLimit?: (msg: string, retryAfter: number) => void
  isPaidUser?: boolean
}

export default function GenerateForm({ onResult, onNoCredits, onPlatformChange, onRateLimit, isPaidUser = false }: Props) {
  const { t } = useI18n()

  const TONES = [
    { id: 'professional', label: t('form.tone.professional') },
    { id: 'casual',       label: t('form.tone.casual') },
    { id: 'luxury',       label: t('form.tone.luxury') },
    { id: 'playful',      label: t('form.tone.playful') },
    { id: 'technical',    label: 'Technical (expert-to-expert)' },
  ]
  const CONDITIONS = [
    { id: '',            label: t('form.condition.none') },
    { id: 'new',         label: t('form.condition.new') },
    { id: 'like new',    label: t('form.condition.likenew') },
    { id: 'refurbished', label: t('form.condition.refurb') },
    { id: 'used',        label: t('form.condition.used') },
    { id: 'for parts',   label: t('form.condition.parts') },
  ]

  const [mode, setMode]         = useState<'text' | 'image' | 'auto'>('text')
  const [platform, setPlatform] = useState(() => loadPref('lf_platform', 'amazon'))
  const [language, setLanguage] = useState(() => loadPref('lf_language', 'English'))
  const [loading, setLoading]   = useState(false)
  const [progressMsg, setProgressMsg] = useState('')
  const [error, setError]       = useState('')
  const [imageFile, setImageFile]       = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [dragOver, setDragOver] = useState(false)
  const [input, setInput] = useState({
    product_name: '', brand_name: '', category: '',
    key_features: '', usp: '', target_audience: '',
    price_range: '', certifications: '', package_contents: '',
    product_condition: '', tone: 'professional',
    price_tier: '', seo_mode: '', keyword_priority: '',
    buyer_persona: '', competitor_angle: '', warranty_info: '',
    technical_specs: '',
  })
  // Auto mode fields
  const [autoProduct, setAutoProduct] = useState('')
  const [autoNotes, setAutoNotes]     = useState('')
  const [autoTone, setAutoTone]       = useState('professional')
  const [showPro, setShowPro]         = useState(false)

  const abortRef  = useRef<AbortController | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => { onPlatformChange?.(platform) }, []) // eslint-disable-line

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setInput(prev => ({ ...prev, [k]: e.target.value }))

  const handleImage = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) { setError(t('form.photo.onlyimage')); return }
    if (file.size > 8 * 1024 * 1024)    { setError(t('form.photo.toolarge'));   return }
    setError('')
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }, [t])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleImage(file)
  }

  const removeImage = () => {
    setImageFile(null); setImagePreview('')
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
    if (mode === 'image' && !imageFile) { setError(t('form.photo.drop')); return }
    if (mode === 'auto' && !autoProduct.trim()) { setError('Please describe the product.'); return }
    setLoading(true); setError(''); setProgressMsg('Connecting...')

    const abort = new AbortController()
    abortRef.current = abort
    try {
      let body: any = { platform, language, genMode: mode, input }

      if (mode === 'image' && imageFile) {
        const { base64, mediaType } = await toBase64(imageFile)
        body = { platform, language, genMode: 'image', input, imageBase64: base64, imageMediaType: mediaType }
      } else if (mode === 'auto') {
        body = {
          platform, language, genMode: 'auto',
          input: { product: autoProduct, notes: autoNotes, tone: autoTone },
        }
      }

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: abort.signal,
      })

      if (res.status === 429) {
        const data = await res.json()
        const retryAfter = data.retry_after ?? 60
        onRateLimit?.(data.error ?? t('err.ratelimit.cooldown'), retryAfter)
        return
      }
      if (res.status === 402) { onNoCredits(); return }
      if (res.status === 403) { setError(t('err.photopaid')); return }
      if (!res.ok || res.headers.get('Content-Type')?.includes('application/json')) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `HTTP ${res.status}`)
      }

      const reader  = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer    = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n'); buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          let event: any
          try { event = JSON.parse(line.slice(6)) } catch { continue }
          if (event.type === 'status' || event.type === 'heartbeat') {
            setProgressMsg(event.message ?? t('form.generating'))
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
      setError(err.message || t('err.unknown'))
    } finally {
      setLoading(false); setProgressMsg(''); abortRef.current = null
    }
  }

  const creditCost  = mode === 'image' ? 2 : 1
  const photoLocked = mode === 'image' && !isPaidUser

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Mode toggle */}
      <div className="flex rounded-lg border border-gray-700 p-1 gap-1">
        {/* Text mode */}
        <button type="button" onClick={() => { setMode('text'); setError('') }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
            mode === 'text' ? 'bg-brand text-white' : 'text-gray-400 hover:text-gray-200'
          }`}>
          <Type size={14} />
          {t('form.mode.text')}
          <span className={`text-xs px-1.5 py-0.5 rounded ${mode === 'text' ? 'bg-white/20' : 'bg-gray-700'}`}>
            {t('form.mode.text.cost')}
          </span>
        </button>

        {/* Photo mode */}
        <button type="button"
          onClick={() => { if (!isPaidUser) return; setMode('image'); setError('') }}
          title={!isPaidUser ? t('form.trial.locked') : undefined}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
            mode === 'image' ? 'bg-brand text-white' : !isPaidUser ? 'text-gray-600 cursor-not-allowed' : 'text-gray-400 hover:text-gray-200'
          }`}>
          {!isPaidUser ? <Lock size={13} /> : <ImageIcon size={14} />}
          {t('form.mode.image')}
          <span className={`text-xs px-1.5 py-0.5 rounded ${mode === 'image' ? 'bg-white/20' : 'bg-gray-700'}`}>
            {!isPaidUser ? '🔒' : t('form.mode.image.cost')}
          </span>
        </button>

        {/* Auto mode */}
        <button type="button" onClick={() => { setMode('auto'); setError('') }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
            mode === 'auto' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-gray-200'
          }`}>
          <Wand2 size={14} />
          Auto
          <span className={`text-xs px-1.5 py-0.5 rounded ${mode === 'auto' ? 'bg-white/20' : 'bg-gray-700'}`}>
            1cr
          </span>
        </button>
      </div>

      {/* Platform */}
      <div>
        <label className="label">{t('form.platform')}</label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {PLATFORMS.map(p => (
            <button key={p.id} type="button"
              onClick={() => { setPlatform(p.id); savePref('lf_platform', p.id); onPlatformChange?.(p.id) }}
              className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                platform === p.id ? 'border-brand bg-brand/10 text-brand' : 'border-gray-700 text-gray-400 hover:border-gray-600'
              }`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Language + Tone (text & image modes) */}
      {mode !== 'auto' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">{t('form.language')}</label>
            <select value={language}
              onChange={e => { setLanguage(e.target.value); savePref('lf_language', e.target.value) }}
              className="input">
              {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t('form.tone')}</label>
            <select value={input.tone} onChange={set('tone')} className="input">
              {TONES.map(t2 => <option key={t2.id} value={t2.id}>{t2.label}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* ── AUTO MODE ── */}
      {mode === 'auto' && (
        <div className="space-y-4">
          {/* Description box */}
          <div className="rounded-xl border border-purple-700/40 bg-purple-900/10 px-4 py-3 text-sm text-purple-300 space-y-1">
            <p className="font-medium flex items-center gap-2"><Wand2 size={14} /> Auto Mode</p>
            <p className="text-xs text-purple-400">
              Just describe the product — AI researches the category, infers features, audience, and USP, then generates a complete listing. No form filling needed.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('form.language')}</label>
              <select value={language}
                onChange={e => { setLanguage(e.target.value); savePref('lf_language', e.target.value) }}
                className="input">
                {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('form.tone')}</label>
              <select value={autoTone} onChange={e => setAutoTone(e.target.value)} className="input">
                {TONES.map(t2 => <option key={t2.id} value={t2.id}>{t2.label}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">
              Product Description *
              <span className="text-gray-500 text-xs ml-2">What is it? Be brief but specific.</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Stainless steel garlic press with silicone handle, dishwasher safe"
              value={autoProduct}
              onChange={e => setAutoProduct(e.target.value)}
              className="input resize-none"
            />
            <p className="text-xs text-gray-600 mt-1">Product type + material + key differentiator gives best results.</p>
          </div>

          <div>
            <label className="label">
              Additional Notes <span className="text-gray-500 text-xs">(optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Target budget-conscious buyers, price point $12-15, include as gift option"
              value={autoNotes}
              onChange={e => setAutoNotes(e.target.value)}
              className="input resize-none"
            />
          </div>

          <div className="text-xs text-gray-600 flex items-start gap-2">
            <span className="text-yellow-500 shrink-0">⚠</span>
            AI-inferred specifications are typical for this product type. Verify details before publishing.
          </div>
        </div>
      )}

      {/* ── IMAGE MODE ── */}
      {mode === 'image' && !photoLocked && (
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
                <p className="text-sm text-gray-300 font-medium">{t('form.photo.drop')}</p>
                <p className="text-xs text-gray-500 mt-1">{t('form.photo.hint')}</p>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('form.brand_name')} <span className="text-gray-500 text-xs">({t('form.optional')})</span></label>
              <input className="input" value={input.brand_name} onChange={set('brand_name')} />
            </div>
            <div>
              <label className="label">{t('form.product_condition')} <span className="text-gray-500 text-xs">({t('form.optional')})</span></label>
              <select className="input" value={input.product_condition} onChange={set('product_condition')}>
                {CONDITIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('form.usp')} <span className="text-gray-500 text-xs">({t('form.optional')})</span></label>
              <input className="input" value={input.usp} onChange={set('usp')} />
            </div>
            <div>
              <label className="label">{t('form.certifications')} <span className="text-gray-500 text-xs">({t('form.optional')})</span></label>
              <input className="input" value={input.certifications} onChange={set('certifications')} />
            </div>
          </div>
        </div>
      )}

      {/* Photo locked notice */}
      {photoLocked && (
        <div className="flex items-center gap-2 text-sm text-yellow-400 bg-yellow-900/10 border border-yellow-600/30 rounded-lg px-3 py-2">
          <Lock size={13} /> {t('form.trial.locked')}
        </div>
      )}

      {/* ── TEXT MODE ── */}
      {mode === 'text' && (
        <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">{t('form.product_name')} *</label>
            <input required className="input" value={input.product_name} onChange={set('product_name')} />
          </div>
          <div>
            <label className="label">{t('form.brand_name')}</label>
            <input className="input" value={input.brand_name} onChange={set('brand_name')} />
          </div>
          <div>
            <label className="label">{t('form.category')} *</label>
            <input required className="input" value={input.category} onChange={set('category')} />
          </div>
          <div>
            <label className="label">{t('form.price_range')}</label>
            <input className="input" value={input.price_range} onChange={set('price_range')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('form.key_features')} *</label>
            <textarea required rows={3} className="input resize-none" value={input.key_features} onChange={set('key_features')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('form.usp')}</label>
            <input className="input" value={input.usp} onChange={set('usp')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('form.target_audience')}</label>
            <input className="input" value={input.target_audience} onChange={set('target_audience')} />
          </div>
          <div>
            <label className="label">{t('form.product_condition')}</label>
            <select className="input" value={input.product_condition} onChange={set('product_condition')}>
              {CONDITIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t('form.certifications')} <span className="text-gray-500 text-xs">({t('form.optional')})</span></label>
            <input className="input" value={input.certifications} onChange={set('certifications')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('form.package_contents')} <span className="text-gray-500 text-xs">({t('form.optional')})</span></label>
            <input className="input" value={input.package_contents} onChange={set('package_contents')} />
          </div>
        </div>

        {/* Pro Settings */}
        <div className="border border-gray-700/50 rounded-xl overflow-hidden">
          <button type="button" onClick={() => setShowPro(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800/40 transition-colors">
            <span className="flex items-center gap-2 text-sm text-gray-400">
              <Settings2 size={14} />
              Pro Settings
              <span className="text-xs text-gray-600">(price tier, SEO mode, buyer persona…)</span>
            </span>
            {showPro ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
          </button>
          {showPro && (
            <div className="border-t border-gray-700/50 px-4 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-900/50">
              <div>
                <label className="label">Price Tier <span className="text-gray-600 text-xs">(affects tone &amp; value arguments)</span></label>
                <select className="input" value={input.price_tier} onChange={set('price_tier')}>
                  <option value="">Auto-detect</option>
                  <option value="budget">Budget / Entry-level</option>
                  <option value="mid">Mid-range / Value</option>
                  <option value="premium">Premium / High-end</option>
                  <option value="luxury">Luxury / Ultra-premium</option>
                </select>
              </div>
              <div>
                <label className="label">SEO Mode <span className="text-gray-600 text-xs">(keyword density)</span></label>
                <select className="input" value={input.seo_mode} onChange={set('seo_mode')}>
                  <option value="">Standard</option>
                  <option value="aggressive">Aggressive (max density)</option>
                  <option value="minimal">Minimal (brand voice first)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Priority Keywords <span className="text-gray-600 text-xs">(must appear in title + bullets)</span></label>
                <input className="input" placeholder="e.g. robot vacuum, pet hair, self-emptying" value={input.keyword_priority} onChange={set('keyword_priority')} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Buyer Persona <span className="text-gray-600 text-xs">(AI writes only for this person)</span></label>
                <textarea rows={2} className="input resize-none" placeholder="e.g. Busy professional, 30-45, has pets, values time over money, reads reviews carefully" value={input.buyer_persona} onChange={set('buyer_persona')} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Competitor Context <span className="text-gray-600 text-xs">(position against this)</span></label>
                <input className="input" placeholder="e.g. Budget alternatives under $200 with basic navigation only" value={input.competitor_angle} onChange={set('competitor_angle')} />
              </div>
              <div>
                <label className="label">Warranty Info <span className="text-gray-600 text-xs">(optional)</span></label>
                <input className="input" placeholder="e.g. 24-month EU warranty, free returns" value={input.warranty_info} onChange={set('warranty_info')} />
              </div>
              <div>
                <label className="label">Technical Specs <span className="text-gray-600 text-xs">(raw specs to force-include)</span></label>
                <input className="input" placeholder="e.g. 12000Pa, 5200mAh, 180min runtime" value={input.technical_specs} onChange={set('technical_specs')} />
              </div>
            </div>
          )}
        </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
            <div className="h-full animate-progress rounded-full bg-brand" />
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-gray-400">
              <Loader2 size={14} className="animate-spin" />
              {progressMsg || t('form.generating')}
            </span>
            <button type="button"
              onClick={() => { abortRef.current?.abort(); setLoading(false); setProgressMsg('') }}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
              {t('form.cancel')}
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" disabled={photoLocked}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-colors disabled:opacity-40 ${
            mode === 'auto'
              ? 'bg-purple-600 hover:bg-purple-500 text-white'
              : 'btn-primary'
          }`}>
          {mode === 'auto' ? <Wand2 size={18} /> : <Sparkles size={18} />}
          {mode === 'auto' ? 'Generate Automatically' : t('form.submit')}
          {' '}({creditCost} {creditCost === 1 ? t('form.mode.text.cost') : t('form.mode.image.cost')})
        </button>
      )}
    </form>
  )
}
