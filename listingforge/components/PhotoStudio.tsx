'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Upload, X, Download, Type, Palette, Sliders, Trash2, Plus,
  ArrowLeft, Loader2, Image as ImageIcon, RefreshCw, Bold, Italic,
  AlignLeft, AlignCenter, AlignRight, Sparkles, Sun, Contrast, Droplets
} from 'lucide-react'

// ── Types ──────────────────────────────────────────────────────────────────────

interface TextItem {
  id: string
  text: string
  fontSize: number
  color: string
  fontWeight: 'normal' | 'bold'
  fontStyle: 'normal' | 'italic'
  fontFamily: string
  posX: number  // 0..1 relative to canvas width
  posY: number  // 0..1 relative to canvas height
  align: 'left' | 'center' | 'right'
}

interface GradientStop { offset: number; color: string }
type CanvasBg =
  | { type: 'solid';       color: string }
  | { type: 'gradient';    angle: number; stops: GradientStop[] }
  | { type: 'transparent' }

interface BgPreset {
  id: string
  label: string
  preview: string       // CSS background-color / gradient for swatch
  canvasBg: CanvasBg
}

interface CanvasSize { id: string; label: string; w: number; h: number }

// ── Constants ──────────────────────────────────────────────────────────────────

const BG_PRESETS: BgPreset[] = [
  {
    id: 'white', label: 'Studio White', preview: '#ffffff',
    canvasBg: { type: 'solid', color: '#ffffff' },
  },
  {
    id: 'gray', label: 'Studio Gray', preview: '#e8e8e8',
    canvasBg: { type: 'solid', color: '#e8e8e8' },
  },
  {
    id: 'black', label: 'Studio Black', preview: '#0a0a0a',
    canvasBg: { type: 'solid', color: '#0a0a0a' },
  },
  {
    id: 'cream', label: 'Cream', preview: '#fdf6e3',
    canvasBg: { type: 'solid', color: '#fdf6e3' },
  },
  {
    id: 'navy', label: 'Deep Navy', preview: '#0d1b2a',
    canvasBg: { type: 'solid', color: '#0d1b2a' },
  },
  {
    id: 'darkblue', label: 'Dark Blue',
    preview: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)',
    canvasBg: { type: 'gradient', angle: 135, stops: [{ offset: 0, color: '#1a1a2e' }, { offset: 1, color: '#0f3460' }] },
  },
  {
    id: 'warmgold', label: 'Warm Gold',
    preview: 'linear-gradient(135deg, #2c1810 0%, #8b4513 100%)',
    canvasBg: { type: 'gradient', angle: 135, stops: [{ offset: 0, color: '#2c1810' }, { offset: 1, color: '#8b4513' }] },
  },
  {
    id: 'purpletech', label: 'Purple Tech',
    preview: 'linear-gradient(135deg, #1a0533 0%, #11998e 100%)',
    canvasBg: { type: 'gradient', angle: 135, stops: [{ offset: 0, color: '#1a0533' }, { offset: 0.5, color: '#2d1b69' }, { offset: 1, color: '#11998e' }] },
  },
  {
    id: 'softgray', label: 'Soft Studio',
    preview: 'linear-gradient(135deg, #e8ecf0 0%, #d4dfe6 100%)',
    canvasBg: { type: 'gradient', angle: 135, stops: [{ offset: 0, color: '#e8ecf0' }, { offset: 1, color: '#d4dfe6' }] },
  },
  {
    id: 'sunset', label: 'Sunset',
    preview: 'linear-gradient(135deg, #fc466b 0%, #3f5efb 100%)',
    canvasBg: { type: 'gradient', angle: 135, stops: [{ offset: 0, color: '#fc466b' }, { offset: 1, color: '#3f5efb' }] },
  },
  {
    id: 'forest', label: 'Forest',
    preview: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)',
    canvasBg: { type: 'gradient', angle: 135, stops: [{ offset: 0, color: '#134e5e' }, { offset: 1, color: '#71b280' }] },
  },
  {
    id: 'rose', label: 'Rose',
    preview: 'linear-gradient(135deg, #f8cdda 0%, #1d2b64 100%)',
    canvasBg: { type: 'gradient', angle: 135, stops: [{ offset: 0, color: '#f8cdda' }, { offset: 1, color: '#1d2b64' }] },
  },
]

const CANVAS_SIZES: CanvasSize[] = [
  { id: '1:1', label: '1:1 Square', w: 1000, h: 1000 },
  { id: '4:5', label: '4:5 Portrait', w: 800, h: 1000 },
  { id: '3:4', label: '3:4 Portrait', w: 750, h: 1000 },
  { id: '16:9', label: '16:9 Wide', w: 1600, h: 900 },
]

const FONT_FAMILIES = [
  { id: 'Inter, sans-serif', label: 'Sans-serif' },
  { id: 'Georgia, serif', label: 'Serif' },
  { id: '"Courier New", monospace', label: 'Mono' },
]

const TEXT_POSITIONS = [
  { label: '↖', posX: 0.08, posY: 0.08, align: 'left' as const },
  { label: '↑', posX: 0.5, posY: 0.08, align: 'center' as const },
  { label: '↗', posX: 0.92, posY: 0.08, align: 'right' as const },
  { label: '←', posX: 0.08, posY: 0.5, align: 'left' as const },
  { label: '·', posX: 0.5, posY: 0.5, align: 'center' as const },
  { label: '→', posX: 0.92, posY: 0.5, align: 'right' as const },
  { label: '↙', posX: 0.08, posY: 0.9, align: 'left' as const },
  { label: '↓', posX: 0.5, posY: 0.9, align: 'center' as const },
  { label: '↘', posX: 0.92, posY: 0.9, align: 'right' as const },
]

// ── Helper ─────────────────────────────────────────────────────────────────────

function makeText(overrides?: Partial<TextItem>): TextItem {
  return {
    id: Math.random().toString(36).slice(2, 9),
    text: 'Product Name',
    fontSize: 52,
    color: '#ffffff',
    fontWeight: 'bold',
    fontStyle: 'normal',
    fontFamily: 'Inter, sans-serif',
    posX: 0.5,
    posY: 0.88,
    align: 'center',
    ...overrides,
  }
}

function Slider({
  label, icon, value, min = 0, max = 200, step = 1, defaultVal,
  onChange, unit = '', hint,
}: {
  label: string; icon?: React.ReactNode; value: number;
  min?: number; max?: number; step?: number; defaultVal: number;
  onChange: (v: number) => void; unit?: string; hint?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          {icon}
          <span>{label}</span>
          {hint && <span className="text-gray-600">{hint}</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-300 tabular-nums w-8 text-right">
            {value > 0 && max > 100 && value !== defaultVal && value > defaultVal ? '+' : ''}{value - defaultVal || value}{unit}
          </span>
          {value !== defaultVal && (
            <button onClick={() => onChange(defaultVal)}
              className="text-xs text-gray-600 hover:text-gray-400 transition-colors">
              ↺
            </button>
          )}
        </div>
      </div>
      <div className="relative h-1.5 bg-gray-700 rounded-full">
        <div className="absolute left-0 top-0 h-full bg-brand rounded-full" style={{ width: `${pct}%` }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
        />
      </div>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function PhotoStudio() {
  // ─ Upload / processing state
  const [step, setStep] = useState<'upload' | 'edit'>('upload')
  const [originalFile, setOriginalFile] = useState<File | null>(null)
  const [originalUrl, setOriginalUrl] = useState('')     // original uploaded image
  const [productUrl, setProductUrl] = useState('')       // after bg removal (or same)
  const [bgRemoved, setBgRemoved] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [removeMsg, setRemoveMsg] = useState('')
  const [removeError, setRemoveError] = useState('')
  const [dragOver, setDragOver] = useState(false)

  // ─ Editor settings
  const [tab, setTab] = useState<'bg' | 'text' | 'adjust'>('bg')
  const [bgPresetId, setBgPresetId] = useState('white')
  const [bgCustom, setBgCustom] = useState('#ffffff')
  const [bgMode, setBgMode] = useState<'preset' | 'custom' | 'transparent'>('preset')

  const [textItems, setTextItems] = useState<TextItem[]>([])
  const [selTextId, setSelTextId] = useState<string | null>(null)

  const [adj, setAdj] = useState({ brightness: 100, contrast: 100, saturation: 100, hue: 0, shadow: 20 })
  const [sizeId, setSizeId] = useState('1:1')
  const [isExporting, setIsExporting] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const selText = textItems.find(t => t.id === selTextId) ?? null
  const canvasSize = CANVAS_SIZES.find(s => s.id === sizeId) ?? CANVAS_SIZES[0]

  // ── Canvas rendering ─────────────────────────────────────────────────────────

  const drawCanvas = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas || !productUrl) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { w, h } = canvasSize
    canvas.width  = w
    canvas.height = h
    ctx.clearRect(0, 0, w, h)

    // ── Background ──
    if (bgMode === 'transparent') {
      const cell = 20
      for (let x = 0; x < w; x += cell) {
        for (let y = 0; y < h; y += cell) {
          ctx.fillStyle = ((x / cell + y / cell) % 2 === 0) ? '#cccccc' : '#ffffff'
          ctx.fillRect(x, y, cell, cell)
        }
      }
    } else {
      const activeBg: CanvasBg =
        bgMode === 'custom'
          ? { type: 'solid', color: bgCustom }
          : (BG_PRESETS.find(p => p.id === bgPresetId)?.canvasBg ?? { type: 'solid', color: '#ffffff' })

      if (activeBg.type === 'solid') {
        ctx.fillStyle = activeBg.color
        ctx.fillRect(0, 0, w, h)
      } else if (activeBg.type === 'gradient') {
        const { angle, stops } = activeBg
        const rad = (angle - 90) * Math.PI / 180
        const len = Math.sqrt(w * w + h * h) / 2
        const cx = w / 2, cy = h / 2
        const grd = ctx.createLinearGradient(
          cx + Math.cos(rad + Math.PI) * len, cy + Math.sin(rad + Math.PI) * len,
          cx + Math.cos(rad) * len, cy + Math.sin(rad) * len,
        )
        stops.forEach(s => grd.addColorStop(s.offset, s.color))
        ctx.fillStyle = grd
        ctx.fillRect(0, 0, w, h)
      }
    }

    // ── Product image ──
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = productUrl
    await new Promise<void>(res => { img.onload = () => res(); img.onerror = () => res() })

    if (img.naturalWidth === 0) return

    // Fit product into 80% of canvas (centered)
    const productPad = 0.80
    const imgAspect = img.naturalWidth / img.naturalHeight
    const cvAspect  = w / h
    let dw, dh
    if (imgAspect > cvAspect) {
      dw = w * productPad; dh = dw / imgAspect
    } else {
      dh = h * productPad; dw = dh * imgAspect
    }
    const dx = (w - dw) / 2
    const dy = (h - dh) / 2

    // Build filter string
    const { brightness, contrast, saturation, hue } = adj
    const filters: string[] = []
    if (brightness !== 100) filters.push(`brightness(${brightness}%)`)
    if (contrast   !== 100) filters.push(`contrast(${contrast}%)`)
    if (saturation !== 100) filters.push(`saturate(${saturation}%)`)
    if (hue        !== 0)   filters.push(`hue-rotate(${hue}deg)`)
    ctx.filter = filters.join(' ') || 'none'

    // Drop shadow
    if (adj.shadow > 0) {
      ctx.shadowColor   = 'rgba(0,0,0,0.45)'
      ctx.shadowBlur    = adj.shadow * 3
      ctx.shadowOffsetX = adj.shadow * 0.4
      ctx.shadowOffsetY = adj.shadow * 0.7
    }

    ctx.drawImage(img, dx, dy, dw, dh)

    ctx.filter      = 'none'
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur  = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0

    // ── Text overlays ──
    for (const item of textItems) {
      const px = item.posX * w
      const py = item.posY * h
      ctx.font      = `${item.fontStyle} ${item.fontWeight} ${item.fontSize}px ${item.fontFamily}`
      ctx.fillStyle = item.color
      ctx.textAlign = item.align
      ctx.textBaseline = 'middle'
      // Subtle text shadow for readability
      ctx.shadowColor   = 'rgba(0,0,0,0.6)'
      ctx.shadowBlur    = 4
      ctx.shadowOffsetX = 1
      ctx.shadowOffsetY = 1
      ctx.fillText(item.text, px, py)
    }
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur  = 0
  }, [productUrl, bgMode, bgPresetId, bgCustom, adj, textItems, canvasSize])

  useEffect(() => { drawCanvas() }, [drawCanvas])

  // ── File handling ────────────────────────────────────────────────────────────

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) { alert('Only image files supported'); return }
    if (file.size > 20 * 1024 * 1024) { alert('Max 20 MB'); return }
    const url = URL.createObjectURL(file)
    setOriginalFile(file)
    setOriginalUrl(url)
    setProductUrl(url)
    setBgRemoved(false)
    setRemoveError('')
    setStep('edit')
  }, [])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  // ── Background removal ───────────────────────────────────────────────────────

  const removeBackground = async () => {
    if (!originalFile) return
    setRemoving(true)
    setRemoveError('')
    setRemoveMsg('Loading AI model (first time may take ~10s)...')
    try {
      const { removeBackground: removeBg } = await import('@imgly/background-removal')
      setRemoveMsg('Removing background...')
      const result = await removeBg(originalFile, {
        model: 'isnet_quint8',
        output: { format: 'image/png' as const, quality: 1 },
        progress: (_key: string, cur: number, total: number) => {
          if (total > 0) setRemoveMsg(`Removing background... ${Math.round((cur / total) * 100)}%`)
        },
      })
      const url = URL.createObjectURL(result)
      setProductUrl(url)
      setBgRemoved(true)
      setRemoveMsg('')
      // Automatically switch to background tab so user picks a new bg
      setTab('bg')
    } catch (err: any) {
      setRemoveError(err.message || 'Background removal failed')
    } finally {
      setRemoving(false)
      if (!removeError) setRemoveMsg('')
    }
  }

  const resetToOriginal = () => {
    if (originalUrl) { setProductUrl(originalUrl); setBgRemoved(false) }
  }

  // ── Text operations ──────────────────────────────────────────────────────────

  const addText = () => {
    const item = makeText()
    setTextItems(prev => [...prev, item])
    setSelTextId(item.id)
    setTab('text')
  }

  const updateText = (id: string, upd: Partial<TextItem>) =>
    setTextItems(prev => prev.map(t => t.id === id ? { ...t, ...upd } : t))

  const deleteText = (id: string) => {
    setTextItems(prev => prev.filter(t => t.id !== id))
    if (selTextId === id) setSelTextId(null)
  }

  // ── Export ───────────────────────────────────────────────────────────────────

  const doExport = async () => {
    setIsExporting(true)
    await drawCanvas()
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `product-card-${Date.now()}.png`
      a.click()
      setIsExporting(false)
    }, 'image/png')
  }

  // ── Upload step ──────────────────────────────────────────────────────────────

  if (step === 'upload') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 bg-brand/10 border border-brand/20 rounded-full px-4 py-1.5 text-sm text-brand mb-2">
              <Sparkles size={14} />
              Photo Studio — Product Card Editor
            </div>
            <h1 className="text-2xl font-bold text-white">Upload a product photo</h1>
            <p className="text-sm text-gray-400">
              Remove background, choose a new one, add text and adjust the image settings — then export a ready-to-use product card.
            </p>
          </div>

          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={`flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all py-16 ${
              dragOver ? 'border-brand bg-brand/5 scale-[1.01]' : 'border-gray-700 hover:border-gray-500 hover:bg-gray-800/30'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-gray-800 flex items-center justify-center">
              <Upload size={28} className="text-gray-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-200">Drop product photo here</p>
              <p className="text-xs text-gray-500 mt-1">JPEG, PNG, WebP · up to 20 MB</p>
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
              className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-xs text-gray-500">
            <div className="bg-gray-800/50 rounded-xl p-3 space-y-1">
              <div className="text-lg">🎭</div>
              <div className="text-gray-300 font-medium">Remove BG</div>
              <div>AI removes background in seconds</div>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-3 space-y-1">
              <div className="text-lg">🎨</div>
              <div className="text-gray-300 font-medium">New Background</div>
              <div>Solid colors, gradients, custom</div>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-3 space-y-1">
              <div className="text-lg">✍️</div>
              <div className="text-gray-300 font-medium">Text & Adjust</div>
              <div>Add text, tune brightness & more</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Edit step ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 shrink-0">
        <button onClick={() => setStep('upload')}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={15} /> New photo
        </button>
        <div className="flex items-center gap-2">
          {/* Canvas size selector */}
          <select value={sizeId} onChange={e => setSizeId(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-gray-300">
            {CANVAS_SIZES.map(s => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
          <button onClick={doExport} disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand/90 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60">
            {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            Export PNG
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden min-h-0">

        {/* ── Settings panel ── */}
        <div className="w-72 shrink-0 border-r border-gray-800 flex flex-col overflow-y-auto">

          {/* BG removal section */}
          <div className="px-4 py-3 border-b border-gray-800 space-y-2">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Background Removal</p>
            {removeError && (
              <p className="text-xs text-red-400 bg-red-900/20 rounded-lg px-3 py-2">{removeError}</p>
            )}
            {removing ? (
              <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-800 rounded-lg px-3 py-2">
                <Loader2 size={13} className="animate-spin shrink-0" />
                <span>{removeMsg}</span>
              </div>
            ) : (
              <div className="flex gap-2">
                <button onClick={removeBackground} disabled={removing}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-2 px-3 rounded-lg bg-brand/10 border border-brand/30 text-brand hover:bg-brand/20 transition-colors">
                  <Sparkles size={12} />
                  {bgRemoved ? 'Re-remove BG' : 'Remove BG (AI)'}
                </button>
                {bgRemoved && (
                  <button onClick={resetToOriginal}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 py-2 px-3 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors">
                    <RefreshCw size={12} /> Reset
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-800 shrink-0">
            {([
              { id: 'bg',     icon: <Palette size={13} />,  label: 'Background' },
              { id: 'text',   icon: <Type size={13} />,     label: 'Text' },
              { id: 'adjust', icon: <Sliders size={13} />,  label: 'Adjust' },
            ] as const).map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 text-xs py-2.5 transition-colors ${
                  tab === t.id ? 'text-brand border-b-2 border-brand' : 'text-gray-500 hover:text-gray-300'
                }`}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">

            {/* ── Background tab ── */}
            {tab === 'bg' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  {(['preset', 'custom', 'transparent'] as const).map(m => (
                    <button key={m} onClick={() => setBgMode(m)}
                      className={`flex-1 text-xs py-1.5 rounded-lg border transition-colors capitalize ${
                        bgMode === m
                          ? 'border-brand bg-brand/10 text-brand'
                          : 'border-gray-700 text-gray-500 hover:border-gray-600'
                      }`}>
                      {m === 'transparent' ? 'None' : m}
                    </button>
                  ))}
                </div>

                {bgMode === 'custom' && (
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400">Custom color</label>
                    <div className="flex items-center gap-3">
                      <input type="color" value={bgCustom} onChange={e => setBgCustom(e.target.value)}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent" />
                      <input type="text" value={bgCustom} onChange={e => setBgCustom(e.target.value)}
                        className="input text-sm font-mono flex-1" placeholder="#ffffff" />
                    </div>
                  </div>
                )}

                {bgMode === 'preset' && (
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Presets</p>
                    <div className="grid grid-cols-4 gap-2">
                      {BG_PRESETS.map(p => (
                        <button key={p.id} onClick={() => setBgPresetId(p.id)}
                          title={p.label}
                          className={`aspect-square rounded-lg transition-all ${
                            bgPresetId === p.id ? 'ring-2 ring-brand scale-105' : 'hover:scale-105'
                          }`}
                          style={{ background: p.preview }} />
                      ))}
                    </div>
                    {bgPresetId && (
                      <p className="text-xs text-gray-500 mt-2">
                        {BG_PRESETS.find(p => p.id === bgPresetId)?.label}
                      </p>
                    )}
                  </div>
                )}

                {bgMode === 'transparent' && (
                  <p className="text-xs text-gray-500">
                    Exports as PNG with transparent background — ideal for use on any platform.
                  </p>
                )}
              </div>
            )}

            {/* ── Text tab ── */}
            {tab === 'text' && (
              <div className="space-y-4">
                <button onClick={addText}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-gray-700 text-sm text-gray-400 hover:border-brand/50 hover:text-brand/70 transition-colors">
                  <Plus size={15} /> Add text overlay
                </button>

                {textItems.length === 0 && (
                  <p className="text-xs text-gray-600 text-center py-4">
                    Add text overlays — product name, price, slogan, discount badge, etc.
                  </p>
                )}

                {/* Text list */}
                <div className="space-y-2">
                  {textItems.map(item => (
                    <div key={item.id}
                      onClick={() => setSelTextId(item.id === selTextId ? null : item.id)}
                      className={`rounded-xl border cursor-pointer transition-colors ${
                        selTextId === item.id
                          ? 'border-brand/50 bg-brand/5'
                          : 'border-gray-700 hover:border-gray-600'
                      }`}>
                      <div className="flex items-center justify-between px-3 py-2">
                        <span className="text-xs text-gray-300 truncate max-w-[160px]">{item.text}</span>
                        <button onClick={e => { e.stopPropagation(); deleteText(item.id) }}
                          className="text-gray-600 hover:text-red-400 transition-colors ml-2 shrink-0">
                          <Trash2 size={12} />
                        </button>
                      </div>

                      {selTextId === item.id && (
                        <div className="border-t border-gray-700/50 px-3 pb-3 space-y-3 mt-1">
                          {/* Text input */}
                          <input
                            className="input text-sm w-full mt-2"
                            value={item.text}
                            onChange={e => updateText(item.id, { text: e.target.value })}
                            placeholder="Enter text..."
                          />

                          {/* Font size + Color */}
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <label className="text-xs text-gray-500 block mb-1">Size</label>
                              <input type="number" min={10} max={200} value={item.fontSize}
                                onChange={e => updateText(item.id, { fontSize: Number(e.target.value) })}
                                className="input text-sm w-full" />
                            </div>
                            <div>
                              <label className="text-xs text-gray-500 block mb-1">Color</label>
                              <input type="color" value={item.color}
                                onChange={e => updateText(item.id, { color: e.target.value })}
                                className="w-10 h-9 rounded-lg cursor-pointer border border-gray-700 bg-transparent" />
                            </div>
                          </div>

                          {/* Font family + style */}
                          <div className="flex gap-2">
                            <select value={item.fontFamily}
                              onChange={e => updateText(item.id, { fontFamily: e.target.value })}
                              className="input text-xs flex-1">
                              {FONT_FAMILIES.map(f => (
                                <option key={f.id} value={f.id}>{f.label}</option>
                              ))}
                            </select>
                            <button onClick={() => updateText(item.id, { fontWeight: item.fontWeight === 'bold' ? 'normal' : 'bold' })}
                              className={`px-2 py-1 rounded border text-xs transition-colors ${item.fontWeight === 'bold' ? 'border-brand bg-brand/10 text-brand' : 'border-gray-700 text-gray-500'}`}>
                              <Bold size={13} />
                            </button>
                            <button onClick={() => updateText(item.id, { fontStyle: item.fontStyle === 'italic' ? 'normal' : 'italic' })}
                              className={`px-2 py-1 rounded border text-xs transition-colors ${item.fontStyle === 'italic' ? 'border-brand bg-brand/10 text-brand' : 'border-gray-700 text-gray-500'}`}>
                              <Italic size={13} />
                            </button>
                          </div>

                          {/* Position grid */}
                          <div>
                            <label className="text-xs text-gray-500 block mb-1.5">Position</label>
                            <div className="grid grid-cols-3 gap-1">
                              {TEXT_POSITIONS.map((pos, i) => {
                                const active = Math.abs(item.posX - pos.posX) < 0.05 && Math.abs(item.posY - pos.posY) < 0.05
                                return (
                                  <button key={i}
                                    onClick={() => updateText(item.id, { posX: pos.posX, posY: pos.posY, align: pos.align })}
                                    className={`aspect-square rounded text-base transition-colors ${
                                      active ? 'bg-brand text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                    }`}>
                                    {pos.label}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Adjustments tab ── */}
            {tab === 'adjust' && (
              <div className="space-y-5">
                <Slider label="Brightness"
                  icon={<Sun size={12} />}
                  value={adj.brightness} min={0} max={200} defaultVal={100}
                  onChange={v => setAdj(a => ({ ...a, brightness: v }))} />

                <Slider label="Contrast"
                  icon={<Contrast size={12} />}
                  value={adj.contrast} min={0} max={200} defaultVal={100}
                  onChange={v => setAdj(a => ({ ...a, contrast: v }))} />

                <Slider label="Saturation"
                  icon={<Droplets size={12} />}
                  value={adj.saturation} min={0} max={200} defaultVal={100}
                  onChange={v => setAdj(a => ({ ...a, saturation: v }))} />

                <Slider label="Color Shift" hint="(hue rotate)"
                  value={adj.hue + 180} min={0} max={360} defaultVal={180}
                  unit="°"
                  onChange={v => setAdj(a => ({ ...a, hue: v - 180 }))} />

                <Slider label="Product Shadow"
                  value={adj.shadow} min={0} max={60} defaultVal={20}
                  onChange={v => setAdj(a => ({ ...a, shadow: v }))} />

                <button onClick={() => setAdj({ brightness: 100, contrast: 100, saturation: 100, hue: 0, shadow: 20 })}
                  className="w-full text-xs text-gray-500 hover:text-gray-300 py-2 rounded-lg border border-gray-800 hover:border-gray-700 transition-colors">
                  Reset all adjustments
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Canvas preview ── */}
        <div className="flex-1 bg-gray-950 flex flex-col items-center justify-center p-6 overflow-auto">
          <div className="relative rounded-xl overflow-hidden shadow-2xl"
            style={{ maxWidth: '100%', maxHeight: 'calc(100vh - 200px)', aspectRatio: `${canvasSize.w}/${canvasSize.h}`, width: '100%' }}>
            <canvas
              ref={canvasRef}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-3">
            {canvasSize.w} × {canvasSize.h} px · PNG export
          </p>
        </div>
      </div>
    </div>  )
}
