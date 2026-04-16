'use client'
import { useState } from 'react'
import { Copy, Check, ChevronRight, Tag } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'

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

interface Props {
  result: Record<string, any>
  platform: string
}

const TAG_FIELDS = new Set(['tags', 'keywords', 'search_terms', 'materials'])

export default function ResultCard({ result, platform: _ }: Props) {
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

  const { title, title_variants, ...rest } = result

  return (
    <div className="card space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-white">{t('result.title')}</h2>
        <button onClick={copyAll} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
          <Copy size={13} /> {t('result.copyall')}
        </button>
      </div>

      {title && (
        <TitleSection title={title} variants={title_variants} />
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
