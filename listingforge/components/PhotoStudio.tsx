'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Camera, Video, Sparkles, Download, Loader2, AlertCircle,
  ChevronDown, ChevronUp, Info, RefreshCw, Copy, Check,
} from 'lucide-react'
import {
  ENVIRONMENTS, LIGHTING_STYLES, SHOT_TYPES, PHOTO_STYLES, MOTION_TYPES, FORMAT_SIZES,
} from '@/lib/photo-studio-prompts'

// ── Types ──────────────────────────────────────────────────────────────────────

type Mode   = 'photo' | 'video'
type Status = 'idle' | 'loading' | 'polling' | 'done' | 'error'

interface PhotoResult { type: 'photo'; url: string; revisedPrompt?: string; promptUsed?: string }
interface VideoResult { type: 'video'; url: string; promptUsed?: string }
type Result = PhotoResult | VideoResult

// ── Pill selector component ───────────────────────────────────────────────────

function PillGrid<T extends string>({
  options, value, onChange, cols = 2,
}: {
  options: Record<T, { label: string; prompt?: string }>
  value: T
  onChange: (v: T) => void
  cols?: number
}) {
  return (
    <div className={`grid gap-1.5`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {(Object.entries(options) as [T, { label: string }][]).map(([id, opt]) => (
        <button key={id} type="button" onClick={() => onChange(id)}
          className={`text-xs py-1.5 px-2 rounded-lg border transition-all text-left leading-tight ${
            value === id
              ? 'border-brand bg-brand/10 text-brand font-medium'
              : 'border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-300'
          }`}>
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function Label({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="flex items-baseline gap-2 mb-2">
      <span className="text-xs font-medium text-gray-300">{children}</span>
      {sub && <span className="text-xs text-gray-600">{sub}</span>}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function PhotoStudio() {
  const [mode,        setMode]        = useState<Mode>('photo')
  const [productName, setProductName] = useState('')
  const [description, setDescription] = useState('')
  const [keywords,    setKeywords]    = useState('')
  const [environment, setEnvironment] = useState<keyof typeof ENVIRONMENTS>('studio_white')
  const [lighting,    setLighting]    = useState<keyof typeof LIGHTING_STYLES>('studio_soft')
  const [shotType,    setShotType]    = useState<keyof typeof SHOT_TYPES>('front')
  const [style,       setStyle]       = useState<keyof typeof PHOTO_STYLES>('commercial')
  const [motion,      setMotion]      = useState<keyof typeof MOTION_TYPES>('orbit')
  const [format,      setFormat]      = useState<keyof typeof FORMAT_SIZES>('1:1')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [status,      setStatus]      = useState<Status>('idle')
  const [progress,    setProgress]    = useState('')
  const [result,      setResult]      = useState<Result | null>(null)
  const [error,       setError]       = useState('')
  const [creditsLeft, setCreditsLeft] = useState<number | null>(null)
  const [promptCopied, setPromptCopied] = useState(false)

  const pollRef  = useRef<ReturnType<typeof setInterval> | null>(null)
  const pollCount = useRef(0)

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current) }, [])

  // ── Generate ────────────────────────────────────────────────────────────────

  const handleGenerate = async () => {
    if (!productName.trim()) { setError('Enter product name first'); return }
    setStatus('loading')
    setError('')
    setResult(null)
    setProgress(mode === 'photo' ? 'Sending to DALL-E 3...' : 'Submitting to AI video model...')

    try {
      if (mode === 'photo') {
        const res = await fetch('/api/photo-studio/generate', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ productName, description, keywords, environment, lighting, shotType, style, format }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
        setResult({ type: 'photo', url: data.imageUrl, revisedPrompt: data.revisedPrompt, promptUsed: data.promptUsed })
        if (data.creditsLeft != null) setCreditsLeft(data.creditsLeft)
        setStatus('done')

      } else {
        const res = await fetch('/api/photo-studio/video-submit', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ productName, description, keywords, environment, lighting, style, motion }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
        if (data.creditsLeft != null) setCreditsLeft(data.creditsLeft)
        setStatus('polling')
        setProgress('Video generating — typically 2–5 minutes...')
        startPolling(data.predictionId, data.promptUsed)
      }
    } catch (e: any) {
      setError(e.message || 'Something went wrong')
      setStatus('error')
    }
  }

  const startPolling = (predictionId: string, promptUsed?: string) => {
    pollCount.current = 0
    pollRef.current = setInterval(async () => {
      pollCount.current++
      // Timeout after 10 minutes (120 polls × 5s)
      if (pollCount.current > 120) {
        clearInterval(pollRef.current!)
        setError('Video generation timed out. Credits have been refunded.')
        setStatus('error')
        return
      }
      try {
        const res  = await fetch(`/api/photo-studio/video-status?id=${predictionId}`)
        const data = await res.json()
        const secs = pollCount.current * 5
        setProgress(`Generating video... ${secs}s elapsed (usually 2–5 min)`)

        if (data.status === 'succeeded' && data.videoUrl) {
          clearInterval(pollRef.current!)
          setResult({ type: 'video', url: data.videoUrl, promptUsed })
          setStatus('done')
        } else if (data.status === 'failed') {
          clearInterval(pollRef.current!)
          setError(data.error || 'Video generation failed')
          setStatus('error')
        }
      } catch { /* network error — keep polling */ }
    }, 5000)
  }

  const reset = () => {
    if (pollRef.current) clearInterval(pollRef.current)
    setStatus('idle')
    setResult(null)
    setError('')
    setProgress('')
  }

  const downloadResult = useCallback(() => {
    if (!result) return
    const a = document.createElement('a')
    a.href     = result.url
    a.download = `${productName.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.${result.type === 'photo' ? 'png' : 'mp4'}`
    a.target   = '_blank'
    a.click()
  }, [result, productName])

  const copyPrompt = useCallback(() => {
    if (!result?.promptUsed) return
    navigator.clipboard.writeText(result.promptUsed)
    setPromptCopied(true)
    setTimeout(() => setPromptCopied(false), 2000)
  }, [result])

  const isLoading = status === 'loading' || status === 'polling'
  const creditCost = mode === 'photo' ? 3 : 15

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col lg:flex-row gap-0 min-h-[80vh]">

      {/* ── Left: Form ── */}
      <div className="w-full lg:w-96 shrink-0 border-r border-gray-800 overflow-y-auto">
        <div className="p-5 space-y-5">

          {/* Mode tabs */}
          <div>
            <div className="flex rounded-xl border border-gray-700 p-1 gap-1">
              <button type="button" onClick={() => { setMode('photo'); reset() }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  mode === 'photo' ? 'bg-brand text-white' : 'text-gray-400 hover:text-gray-200'
                }`}>
                <Camera size={14} />
                AI Photo
                <span className={`text-xs px-1.5 py-0.5 rounded ${mode === 'photo' ? 'bg-white/20' : 'bg-gray-800'}`}>3cr</span>
              </button>
              <button type="button" onClick={() => { setMode('video'); reset() }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  mode === 'video' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-gray-200'
                }`}>
                <Video size={14} />
                AI Video
                <span className={`text-xs px-1.5 py-0.5 rounded ${mode === 'video' ? 'bg-white/20' : 'bg-gray-800'}`}>15cr</span>
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-2 flex items-start gap-1">
              <Info size={11} className="shrink-0 mt-0.5" />
              {mode === 'photo'
                ? 'DALL-E 3 HD generates a professional product photo based on your description.'
                : 'AI video model creates a 5-second product advertisement video. Takes 2–5 min.'}
            </p>
          </div>

          {/* Product details */}
          <div className="space-y-3">
            <div>
              <Label>Product Name *</Label>
              <input
                className="input w-full"
                placeholder="e.g. Stainless Steel Garlic Press"
                value={productName}
                onChange={e => setProductName(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <Label sub="(colors, material, shape, size)">Visual Description</Label>
              <textarea
                rows={3}
                className="input w-full resize-none"
                placeholder="e.g. Matte black cylindrical body with silver accents, brushed aluminum top, compact 15cm height"
                value={description}
                onChange={e => setDescription(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <Label sub="comma-separated — will appear in listing">Keywords / Key Features</Label>
              <input
                className="input w-full"
                placeholder="e.g. dishwasher safe, ergonomic handle, BPA-free, non-slip base"
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Scene Settings */}
          <div className="space-y-4">
            <div>
              <Label>Scene / Environment</Label>
              <PillGrid options={ENVIRONMENTS} value={environment} onChange={setEnvironment} cols={2} />
            </div>

            <div>
              <Label>Lighting</Label>
              <PillGrid options={LIGHTING_STYLES} value={lighting} onChange={setLighting} cols={2} />
            </div>

            {mode === 'photo' && (
              <div>
                <Label>Shot Type</Label>
                <PillGrid options={SHOT_TYPES} value={shotType} onChange={setShotType} cols={2} />
              </div>
            )}

            {mode === 'video' && (
              <div>
                <Label>Camera Motion</Label>
                <PillGrid options={MOTION_TYPES} value={motion} onChange={setMotion} cols={2} />
              </div>
            )}

            {/* Advanced settings */}
            <div className="border border-gray-800 rounded-xl overflow-hidden">
              <button type="button"
                onClick={() => setShowAdvanced(v => !v)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-colors">
                <span>Visual Style & Format</span>
                {showAdvanced ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
              {showAdvanced && (
                <div className="border-t border-gray-800 px-4 py-4 space-y-4">
                  <div>
                    <Label>Visual Style</Label>
                    <PillGrid options={PHOTO_STYLES} value={style} onChange={setStyle} cols={2} />
                  </div>
                  {mode === 'photo' && (
                    <div>
                      <Label>Output Format</Label>
                      <PillGrid
                        options={Object.fromEntries(
                          Object.entries(FORMAT_SIZES).map(([k, v]) => [k, { label: v.label }])
                        ) as typeof FORMAT_SIZES}
                        value={format}
                        onChange={setFormat}
                        cols={3}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Credits info */}
          {creditsLeft != null && (
            <p className="text-xs text-gray-500">
              Credits remaining: <span className="text-brand font-medium">{creditsLeft}</span>
            </p>
          )}

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading || !productName.trim()}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              mode === 'video'
                ? 'bg-purple-600 hover:bg-purple-500 text-white'
                : 'btn-primary'
            }`}>
            {isLoading
              ? <><Loader2 size={16} className="animate-spin" /> {progress || 'Generating...'}</>
              : <><Sparkles size={16} /> Generate {mode === 'photo' ? 'Photo' : 'Video'} ({creditCost} credits)</>
            }
          </button>

          {status === 'polling' && (
            <button type="button" onClick={reset}
              className="w-full text-xs text-gray-500 hover:text-gray-300 py-2 transition-colors">
              Cancel polling (credits already spent)
            </button>
          )}
        </div>
      </div>

      {/* ── Right: Result ── */}
      <div className="flex-1 bg-gray-950 flex flex-col items-center justify-center p-6 min-h-[500px]">

        {/* Idle state */}
        {status === 'idle' && !result && (
          <div className="text-center space-y-4 max-w-sm">
            <div className="w-20 h-20 rounded-2xl bg-gray-800/50 flex items-center justify-center mx-auto">
              {mode === 'photo' ? <Camera size={36} className="text-gray-600" /> : <Video size={36} className="text-gray-600" />}
            </div>
            <div>
              <p className="text-gray-400 font-medium">
                {mode === 'photo' ? 'AI Product Photo Generator' : 'AI Product Video Generator'}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Fill in the product details and settings on the left, then click Generate.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
              <div className="bg-gray-800/30 rounded-xl p-3">
                <div className="text-xl mb-1">🎯</div>
                <div>Describe your product</div>
              </div>
              <div className="bg-gray-800/30 rounded-xl p-3">
                <div className="text-xl mb-1">🎨</div>
                <div>Choose scene & style</div>
              </div>
              <div className="bg-gray-800/30 rounded-xl p-3">
                <div className="text-xl mb-1">⬇️</div>
                <div>Download & use</div>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {isLoading && !result && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-brand/20 border-t-brand animate-spin mx-auto" />
            <div>
              <p className="text-gray-300 font-medium">
                {mode === 'photo' ? 'Generating product photo...' : 'Generating product video...'}
              </p>
              <p className="text-sm text-gray-500 mt-1">{progress}</p>
              {status === 'polling' && (
                <p className="text-xs text-gray-600 mt-2">You can wait or come back — generation continues on server.</p>
              )}
            </div>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className="text-center space-y-4 max-w-sm">
            <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400 text-left">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={reset}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 mx-auto transition-colors">
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="w-full max-w-2xl space-y-4">
            {/* Image result */}
            {result.type === 'photo' && (
              <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.url}
                  alt={productName}
                  className="w-full object-contain bg-gray-900"
                  style={{ maxHeight: '600px' }}
                />
              </div>
            )}

            {/* Video result */}
            {result.type === 'video' && (
              <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-2xl bg-black">
                <video
                  src={result.url}
                  controls
                  autoPlay
                  loop
                  className="w-full"
                  style={{ maxHeight: '500px' }}
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <button onClick={downloadResult}
                className="flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand/90 text-white text-sm font-medium rounded-xl transition-colors">
                <Download size={14} />
                Download {result.type === 'photo' ? 'PNG' : 'MP4'}
              </button>
              <button onClick={reset}
                className="flex items-center gap-2 px-4 py-2 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white text-sm rounded-xl transition-colors">
                <RefreshCw size={14} />
                Generate New
              </button>
              {result.promptUsed && (
                <button onClick={copyPrompt}
                  className="flex items-center gap-2 px-3 py-2 border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-gray-200 text-sm rounded-xl transition-colors">
                  {promptCopied ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                  {promptCopied ? 'Copied!' : 'Copy Prompt'}
                </button>
              )}
            </div>

            {/* Revised prompt (collapsed) */}
            {result.type === 'photo' && result.revisedPrompt && (
              <details className="text-xs text-gray-600">
                <summary className="cursor-pointer hover:text-gray-400 transition-colors">DALL-E revised prompt ↓</summary>
                <p className="mt-2 p-3 bg-gray-900 rounded-lg leading-relaxed">{result.revisedPrompt}</p>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
