'use client'
import { useState, useRef } from 'react'
import { Copy, Check, ChevronRight, Tag, Image as ImageIcon, Loader2, Download, X, Wand2, Upload } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'

// ─── Export helpers ───────────────────────────────────────────────────────────

function resultToText(result: Record<string, any>): string {
  return Object.entries(result)
    .filter(([k]) => k !== 'title_variants')
    .map(([k, v]) => {
      const label = k.toUpperCase().replace(/_/g, ' ')
      if (Array.isArray(v)) return `${label}\n${v.join('\n')}`
      if (v && typeof v === 'object') return `${label}\n${Object.entries(v).map(([a, b]) => `${a}: ${b}`).join('\n')}`
      return `${label}\n${v}`
    })
    .join('\n\n')
}

function resultToCsv(result: Record<string, any>): string {
  const rows: string[][] = [['Field', 'Value']]
  for (const [k, v] of Object.entries(result)) {
    if (k === 'title_variants') continue
    if (Array.isArray(v)) {
      v.forEach((item, i) => rows.push([`${k}_${i + 1}`, String(item)]))
    } else if (v && typeof v === 'object') {
      Object.entries(v).forEach(([a, b]) => rows.push([`${k}_${a}`, String(b)]))
    } else {
      rows.push([k, String(v ?? '')])
    }
  }
  return rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

function useCopy(text: string) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return { copied, copy }
}

function CopyBtn({ text, size = 14 }: { text: string; size?: number }) {
  const { copied, copy } = useCopy(text)
  return (
    <button onClick={copy}
      className="p-1.5 rounded-md text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"
      title="Copy">
      {copied
        ? <Check size={size} className="text-green-400" />
        : <Copy size={size} />}
    </button>
  )
}

/** Title + its variants as selectable tabs */
function TitleSection({ title, variants }: { title: string; variants?: string[] }) {
  const { t } = useI18n()
  const all = [title, ...(variants ?? [])]
  const [selected, setSelected] = useState(0)
  const { copied, copy } = useCopy(all[selected])
  const optionLabels = [t('result.optionA'), t('result.optionB'), t('result.optionC')]

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Title</h3>
        <button onClick={copy}
          className="p-1.5 rounded-md text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"
          title="Copy title">
          {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
        </button>
      </div>

      {all.length > 1 && (
        <div className="flex gap-1.5 flex-wrap">
          {all.map((_, i) => (
            <button key={i} onClick={() => setSelected(i)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                i === selected
                  ? 'border-brand bg-brand/10 text-brand'
                  : 'border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300'
              }`}>
              {optionLabels[i] ?? `Option ${String.fromCharCode(65 + i)}`}
            </button>
          ))}
          <span className="text-xs text-gray-600 self-center ml-1">{t('result.switch')}</span>
        </div>
      )}

      <p className="text-sm text-white bg-gray-800/60 rounded-lg px-4 py-3 font-medium leading-snug border border-gray-700/50">
        {all[selected]}
      </p>
    </div>
  )
}

/** Bullet list with individual copy buttons */
function BulletSection({ items }: { items: string[] }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Bullets</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 group">
            <ChevronRight size={14} className="text-brand mt-0.5 shrink-0" />
            <span className="text-sm text-gray-300 flex-1 leading-snug">{item}</span>
            <CopyBtn text={item} size={13} />
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Tag/keyword cloud */
function TagsSection({ title, items }: { title: string; items: string[] }) {
  const { copied, copy } = useCopy(items.join(', '))
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
          <Tag size={11} /> {title.replace(/_/g, ' ')}
        </h3>
        <CopyBtn text={items.join(', ')} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((tag, i) => (
          <span key={i}
            className="text-xs px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 border border-gray-700/50 cursor-pointer hover:border-brand/50 hover:text-brand transition-colors"
            onClick={() => navigator.clipboard.writeText(tag)}
            title="Click to copy">
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Key-value table */
function TableSection({ title, data }: { title: string; data: Record<string, string> }) {
  const text = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n')
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{title.replace(/_/g, ' ')}</h3>
        <CopyBtn text={text} />
      </div>
      <table className="w-full text-sm">
        <tbody>
          {Object.entries(data).map(([k, v]) => (
            <tr key={k} className="border-b border-gray-800/60 last:border-0">
              <td className="py-1.5 pr-4 text-gray-500 font-medium w-40 shrink-0">{k}</td>
              <td className="py-1.5 text-gray-300">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Generic long-text section */
function TextSection({ title, value }: { title: string; value: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{title.replace(/_/g, ' ')}</h3>
        <CopyBtn text={value} />
      </div>
      <p className="text-sm text-gray-300 bg-gray-800/50 rounded-lg px-4 py-3 whitespace-pre-wrap leading-relaxed border border-gray-700/30">
        {value}
      </p>
    </div>
  )
}

/** DALL-E 3 image generation panel */
function GenerateImagePanel({ title, description, isPaid }: { title: string; description?: string; isPaid?: boolean }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [error, setError] = useState('')

  const generate = async () => {
    setState('loading')
    setError('')
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Generation failed'); setState('error'); return }
      setImageUrl(data.imageUrl)
      setState('done')
    } catch {
      setError('Network error. Please try again.')
      setState('error')
    }
  }

  if (!isPaid) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
            <ImageIcon size={11} /> Product Image (DALL-E 3)
          </h3>
          <span className="text-xs px-3 py-1.5 rounded-lg border border-gray-700/50 text-gray-600 flex items-center gap-1.5 cursor-not-allowed">
            🔒 Paid users only
          </span>
        </div>
        <p className="text-xs text-gray-600 bg-gray-800/30 rounded-lg px-4 py-3 border border-gray-800">
          Generate a professional product photo with DALL-E 3. Available after purchasing credits.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
          <ImageIcon size={11} /> Product Image (DALL-E 3)
        </h3>
        {state !== 'loading' && (
          <button
            onClick={generate}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-brand hover:text-brand transition-colors flex items-center gap-1.5">
            {state === 'done' ? (
              <><ImageIcon size={12} /> Regenerate (2 credits)</>
            ) : (
              <><ImageIcon size={12} /> Generate Image (2 credits)</>
            )}
          </button>
        )}
      </div>

      {state === 'idle' && (
        <p className="text-xs text-gray-600 bg-gray-800/30 rounded-lg px-4 py-3 border border-gray-800">
          Generate a professional product photo with DALL-E 3 based on your listing content.
        </p>
      )}

      {state === 'loading' && (
        <div className="flex items-center gap-3 bg-gray-800/30 rounded-lg px-4 py-6 border border-gray-800 justify-center">
          <Loader2 size={18} className="animate-spin text-brand" />
          <span className="text-sm text-gray-400">Generating image, please wait…</span>
        </div>
      )}

      {state === 'error' && (
        <div className="flex items-center gap-2 bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-400">
          <X size={14} className="shrink-0" />
          {error}
        </div>
      )}

      {state === 'done' && imageUrl && (
        <div className="space-y-2">
          <div className="relative rounded-xl overflow-hidden border border-gray-700/50">
            <img src={imageUrl} alt={title} className="w-full object-cover rounded-xl" />
          </div>
          <p className="text-xs text-gray-600">
            Image is valid for ~60 minutes.{' '}
            <a href={imageUrl} target="_blank" rel="noopener noreferrer"
              className="text-brand hover:underline inline-flex items-center gap-1">
              <Download size={11} /> Open full size
            </a>
          </p>
        </div>
      )}
    </div>
  )
}



/** Photo enhancement panel — rework product photo background/lighting via GPT-4o + DALL-E 3 */
function EnhanceImagePanel({ isPaid }: { isPaid?: boolean }) {
  const [state, setState]         = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [imageUrl, setImageUrl]   = useState<string | null>(null)
  const [stylePrompt, setStyle]   = useState('')
  const [preview, setPreview]     = useState<string | null>(null)
  const [file, setFile]           = useState<File | null>(null)
  const [error, setError]         = useState('')
  const fileRef                   = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    setFile(f)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(f)
  }

  const enhance = async () => {
    if (!file) { setError('Upload a product photo first.'); return }
    setState('loading'); setError(''); setImageUrl(null)
    try {
      const reader = new FileReader()
      const b64: string = await new Promise((res, rej) => {
        reader.onload = e => res((e.target?.result as string).split(',')[1])
        reader.onerror = rej
        reader.readAsDataURL(file)
      })
      const resp = await fetch('/api/enhance-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: b64, mimeType: file.type, stylePrompt }),
      })
      const data = await resp.json()
      if (!resp.ok) { setError(data.error ?? 'Enhancement failed'); setState('error'); return }
      setImageUrl(data.imageUrl)
      setState('done')
    } catch {
      setError('Network error. Please try again.')
      setState('error')
    }
  }

  if (!isPaid) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
            <Wand2 size={11} /> Photo Enhancement
          </h3>
          <span className="text-xs px-3 py-1.5 rounded-lg border border-gray-700/50 text-gray-600 flex items-center gap-1.5 cursor-not-allowed">
            🔒 Paid users only
          </span>
        </div>
        <p className="text-xs text-gray-600 bg-gray-800/30 rounded-lg px-4 py-3 border border-gray-800">
          Upload your product photo and AI reworks the background, lighting and staging. Available after purchasing credits.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
          <Wand2 size={11} /> Photo Enhancement
        </h3>
        {state !== 'loading' && (
          <button type="button" onClick={enhance}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-brand hover:text-brand transition-colors flex items-center gap-1.5">
            <Wand2 size={12} /> {state === 'done' ? 'Re-enhance (2 credits)' : 'Enhance Photo (2 credits)'}
          </button>
        )}
      </div>

      {/* Upload zone */}
      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-gray-700 hover:border-brand/50 rounded-xl p-4 cursor-pointer transition-colors flex items-center gap-4">
        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
        {preview ? (
          <img src={preview} alt="preview" className="w-20 h-20 object-cover rounded-lg border border-gray-700 shrink-0" />
        ) : (
          <div className="w-20 h-20 rounded-lg border border-gray-700 bg-gray-800/50 flex items-center justify-center shrink-0">
            <Upload size={20} className="text-gray-600" />
          </div>
        )}
        <div>
          <p className="text-sm text-gray-300">{file ? file.name : 'Click to upload product photo'}</p>
          <p className="text-xs text-gray-600 mt-0.5">JPG, PNG, WEBP — max 20 MB</p>
        </div>
      </div>

      <input value={stylePrompt} onChange={e => setStyle(e.target.value)}
        placeholder="Style prompt (optional) — e.g. white studio, marble surface, soft warm light"
        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand" />

      {state === 'loading' && (
        <div className="flex items-center gap-3 bg-gray-800/30 rounded-lg px-4 py-6 border border-gray-800 justify-center">
          <Loader2 size={18} className="animate-spin text-brand" />
          <span className="text-sm text-gray-400">Enhancing photo, please wait…</span>
        </div>
      )}
      {state === 'error' && (
        <div className="flex items-center gap-2 bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-400">
          <X size={14} className="shrink-0" /> {error}
        </div>
      )}
      {state === 'done' && imageUrl && (
        <div className="space-y-2">
          <div className="relative rounded-xl overflow-hidden border border-gray-700/50">
            <img src={imageUrl} alt="enhanced" className="w-full object-cover rounded-xl" />
          </div>
          <p className="text-xs text-gray-600">
            Enhanced photo is valid for ~60 minutes.{' '}
            <a href={imageUrl} target="_blank" rel="noopener noreferrer"
              className="text-brand hover:underline inline-flex items-center gap-1">
              <Download size={11} /> Open full size
            </a>
          </p>
        </div>
      )}
    </div>
  )
}

// ─── Analysis panels ──────────────────────────────────────────────────────────

function ScoreBar({ label, value, max = 100, color = '#6366f1' }: { label: string; value: number; max?: number; color?: string }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-400 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs text-gray-400 w-8 text-right">{value}</span>
    </div>
  )
}

function gradeColor(g: string) {
  return g === 'A' ? '#22c55e' : g === 'B' ? '#84cc16' : g === 'C' ? '#eab308' : g === 'D' ? '#f97316' : '#ef4444'
}

function AuditPanel({ audit }: { audit: any }) {
  const before = audit.score_before ?? 0
  const after  = audit.score_after  ?? 0
  const gb = audit.grade_before ?? (before >= 85 ? 'A' : before >= 70 ? 'B' : before >= 50 ? 'C' : before >= 30 ? 'D' : 'F')
  const ga = audit.grade_after  ?? (after  >= 85 ? 'A' : after  >= 70 ? 'B' : after  >= 50 ? 'C' : after  >= 30 ? 'D' : 'F')

  return (
    <div className="space-y-4 rounded-xl border border-gray-700/60 bg-gray-900/40 p-5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-2">
        📋 Listing Audit
      </h3>

      {/* Score comparison */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-red-900/10 border border-red-700/20 p-3 text-center">
          <p className="text-xs text-gray-500 mb-1">Before</p>
          <p className="text-2xl font-bold text-white">{before}</p>
          <p className="text-sm font-bold mt-0.5" style={{ color: gradeColor(gb) }}>{gb}</p>
        </div>
        <div className="rounded-lg bg-green-900/10 border border-green-700/20 p-3 text-center">
          <p className="text-xs text-gray-500 mb-1">After</p>
          <p className="text-2xl font-bold text-white">{after}</p>
          <p className="text-sm font-bold mt-0.5" style={{ color: gradeColor(ga) }}>{ga}</p>
        </div>
      </div>

      {/* Top improvement */}
      {audit.top_improvement && (
        <div className="flex items-start gap-2 rounded-lg bg-brand/5 border border-brand/20 px-3 py-2">
          <span className="text-brand text-sm shrink-0">★</span>
          <p className="text-sm text-gray-300">{audit.top_improvement}</p>
        </div>
      )}

      {/* Issues */}
      {audit.issues?.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-red-400 uppercase tracking-wide">Issues fixed</p>
          {audit.issues.map((issue: string, i: number) => (
            <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-red-400 shrink-0 mt-0.5">✕</span> {issue}
            </div>
          ))}
        </div>
      )}

      {/* Strengths */}
      {audit.strengths?.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-green-400 uppercase tracking-wide">Already strong</p>
          {audit.strengths.map((s: string, i: number) => (
            <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-green-400 shrink-0 mt-0.5">✓</span> {s}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ReviewAnalysisPanel({ analysis }: { analysis: any }) {
  const { sentiment, top_complaints, top_praises, buyer_fears, buyer_language, who_is_buying, top_return_reason, key_insight } = analysis
  const pos = sentiment?.positive ?? 0
  const neu = sentiment?.neutral  ?? 0
  const neg = sentiment?.negative ?? 0

  return (
    <div className="space-y-4 rounded-xl border border-gray-700/60 bg-gray-900/40 p-5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">📊 Review Analysis</h3>

      {/* Sentiment */}
      {sentiment && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Sentiment</p>
          <ScoreBar label="Positive" value={pos} color="#22c55e" />
          <ScoreBar label="Neutral"  value={neu} color="#6b7280" />
          <ScoreBar label="Negative" value={neg} color="#ef4444" />
        </div>
      )}

      {/* Key insight */}
      {key_insight && (
        <div className="flex items-start gap-2 rounded-lg bg-brand/5 border border-brand/20 px-3 py-2">
          <span className="text-brand shrink-0">💡</span>
          <p className="text-sm text-gray-300">{key_insight}</p>
        </div>
      )}

      {/* Who is buying */}
      {who_is_buying && (
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Who's buying</p>
          <p className="text-sm text-gray-300">{who_is_buying}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Praises */}
        {top_praises?.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-green-400 uppercase tracking-wide">Top praises</p>
            {top_praises.map((p: string, i: number) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-green-400 shrink-0">✓</span> {p}
              </div>
            ))}
          </div>
        )}

        {/* Complaints */}
        {top_complaints?.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-red-400 uppercase tracking-wide">Top complaints</p>
            {top_complaints.map((c: string, i: number) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-red-400 shrink-0">✕</span> {c}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Return reason */}
      {top_return_reason && (
        <div className="flex items-start gap-2 rounded-lg bg-orange-900/10 border border-orange-700/20 px-3 py-2">
          <span className="text-orange-400 shrink-0">⚠</span>
          <div>
            <p className="text-xs text-orange-400 font-medium mb-0.5">#1 return/complaint reason</p>
            <p className="text-sm text-gray-300">{top_return_reason}</p>
          </div>
        </div>
      )}

      {/* Buyer fears */}
      {buyer_fears?.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-yellow-400 uppercase tracking-wide">Pre-purchase fears addressed</p>
          {buyer_fears.map((f: string, i: number) => (
            <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-yellow-400 shrink-0">→</span> {f}
            </div>
          ))}
        </div>
      )}

      {/* Buyer language */}
      {buyer_language?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-blue-400 uppercase tracking-wide mb-2">Voice of customer — used in listing</p>
          <div className="flex flex-wrap gap-1.5">
            {buyer_language.map((phrase: string, i: number) => (
              <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-blue-900/20 border border-blue-700/30 text-blue-300">
                "{phrase}"
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function CompetitorAnalysisPanel({ data }: { data: any }) {
  const { their_positioning, weaknesses, ignored_segments, keyword_gaps, conversion_risks, your_angle } = data

  return (
    <div className="space-y-4 rounded-xl border border-gray-700/60 bg-gray-900/40 p-5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">⚔️ Competitor Analysis</h3>

      {/* Your angle */}
      {your_angle && (
        <div className="flex items-start gap-2 rounded-lg bg-brand/5 border border-brand/20 px-3 py-2.5">
          <span className="text-brand shrink-0">🎯</span>
          <div>
            <p className="text-xs text-brand font-medium mb-0.5 uppercase tracking-wide">Your counter-positioning</p>
            <p className="text-sm text-white font-medium">{your_angle}</p>
          </div>
        </div>
      )}

      {/* Their positioning */}
      {their_positioning && (
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Their strategy</p>
          <p className="text-sm text-gray-400">{their_positioning}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Weaknesses */}
        {weaknesses?.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-red-400 uppercase tracking-wide">Their weaknesses</p>
            {weaknesses.map((w: string, i: number) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-red-400 shrink-0">✕</span> {w}
              </div>
            ))}
          </div>
        )}

        {/* Ignored segments */}
        {ignored_segments?.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-green-400 uppercase tracking-wide">Segments you can own</p>
            {ignored_segments.map((s: string, i: number) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-green-400 shrink-0">→</span> {s}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Keyword gaps */}
      {keyword_gaps?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-yellow-400 uppercase tracking-wide mb-2">Keyword gaps — terms they missed</p>
          <div className="flex flex-wrap gap-1.5">
            {keyword_gaps.map((kw: string, i: number) => (
              <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-yellow-900/20 border border-yellow-700/30 text-yellow-300">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Conversion risks */}
      {conversion_risks?.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-orange-400 uppercase tracking-wide">Their conversion risks (you fixed these)</p>
          {conversion_risks.map((r: string, i: number) => (
            <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-orange-400 shrink-0">⚠</span> {r}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface Props {
  result: Record<string, any>
  platform: string
  showImageGen?: boolean
  isPaid?: boolean
}

const TAG_FIELDS = new Set(['tags', 'keywords', 'search_terms', 'materials'])

export default function ResultCard({ result, platform: _, showImageGen = true, isPaid = false }: Props) {
  const { t } = useI18n()

  const copyAll = () => {
    const lines = Object.entries(result)
      .filter(([k]) => !['title_variants','audit','analysis','competitor_analysis'].includes(k))
      .map(([k, v]) => {
        const label = k.toUpperCase().replace(/_/g, ' ')
        if (Array.isArray(v)) return `${label}\n${v.join('\n')}`
        if (v && typeof v === 'object') return `${label}\n${Object.entries(v).map(([a, b]) => `${a}: ${b}`).join('\n')}`
        return `${label}\n${v}`
      })
    navigator.clipboard.writeText(lines.join('\n\n'))
  }

  const { title, title_variants, description, short_description,
          audit, analysis, competitor_analysis, ...rest } = result

  const descriptionText = description ?? short_description ?? ''

  return (
    <div className="card space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-semibold text-white">{t('result.title')}</h2>
        <div className="flex items-center gap-2">
          <button onClick={copyAll} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Copy size={13} /> {t('result.copyall')}
          </button>
          <button
            onClick={() => downloadFile(resultToText(result), 'listing.txt', 'text/plain')}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Download size={13} /> TXT
          </button>
          <button
            onClick={() => downloadFile(resultToCsv(result), 'listing.csv', 'text/csv')}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Download size={13} /> CSV
          </button>
        </div>
      </div>

      {/* Analysis panels — shown BEFORE the listing */}
      {audit            && <AuditPanel audit={audit} />}
      {analysis         && <ReviewAnalysisPanel analysis={analysis} />}
      {competitor_analysis && <CompetitorAnalysisPanel data={competitor_analysis} />}

      {/* Listing content */}
      {title && <TitleSection title={title} variants={title_variants} />}

      {title && showImageGen && (
        <>
          <div className="border-t border-gray-800/60" />
          <GenerateImagePanel title={title} description={descriptionText} isPaid={isPaid} />
          <div className="border-t border-gray-800/60" />
          <EnhanceImagePanel isPaid={isPaid} />
          <div className="border-t border-gray-800/60" />
        </>
      )}

      {short_description && typeof short_description === 'string' && short_description.trim() && (
        <TextSection title="short_description" value={short_description} />
      )}

      {description && typeof description === 'string' && description.trim() && (
        <TextSection title="description" value={description} />
      )}

      {Object.entries(rest).map(([key, value]) => {
        if (Array.isArray(value)) {
          if (TAG_FIELDS.has(key)) return <TagsSection key={key} title={key} items={value as string[]} />
          return <BulletSection key={key} items={value as string[]} />
        }
        if (value && typeof value === 'object') {
          return <TableSection key={key} title={key} data={value as Record<string, string>} />
        }
        if (typeof value === 'string' && value.trim()) {
          return <TextSection key={key} title={key} value={value} />
        }
        return null
      })}
    </div>
  )
}
