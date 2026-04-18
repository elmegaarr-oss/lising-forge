'use client'
import { useState } from 'react'
import { Copy, Check, ChevronRight, Tag, Image as ImageIcon, Loader2, Download, X } from 'lucide-react'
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
function GenerateImagePanel({ title, description }: { title: string; description?: string }) {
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
              <><ImageIcon size={12} /> Regenerate</>
            ) : (
              <><ImageIcon size={12} /> Generate Image</>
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

interface Props {
  result: Record<string, any>
  platform: string
  showImageGen?: boolean
}

const TAG_FIELDS = new Set(['tags', 'keywords', 'search_terms', 'materials'])

export default function ResultCard({ result, platform: _, showImageGen = true }: Props) {
  const { t } = useI18n()

  const copyAll = () => {
    const lines = Object.entries(result)
      .filter(([k]) => k !== 'title_variants')
      .map(([k, v]) => {
        const label = k.toUpperCase().replace(/_/g, ' ')
        if (Array.isArray(v)) return `${label}\n${v.join('\n')}`
        if (v && typeof v === 'object') return `${label}\n${Object.entries(v).map(([a, b]) => `${a}: ${b}`).join('\n')}`
        return `${label}\n${v}`
      })
    navigator.clipboard.writeText(lines.join('\n\n'))
  }

  const { title, title_variants, description, short_description, ...rest } = result

  // Find best description text for image generation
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

      {title && (
        <TitleSection title={title} variants={title_variants} />
      )}

      {/* Image generation panel — only for listings, not for analyze/compete results */}
      {title && showImageGen && (
        <>
          <div className="border-t border-gray-800/60" />
          <GenerateImagePanel title={title} description={descriptionText} />
          <div className="border-t border-gray-800/60" />
        </>
      )}

      {/* Short description if present */}
      {short_description && typeof short_description === 'string' && short_description.trim() && (
        <TextSection title="short_description" value={short_description} />
      )}

      {/* Description if present */}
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
