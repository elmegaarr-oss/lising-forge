'use client'
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy} className="text-gray-500 hover:text-gray-300 transition-colors">
      {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
    </button>
  )
}

function Section({ title, value }: { title: string; value: any }) {
  // Determine content type
  const isArray  = Array.isArray(value)
  const isObject = value !== null && typeof value === 'object' && !isArray

  const copyText = isArray
    ? (value as string[]).join('\n')
    : isObject
    ? Object.entries(value as Record<string,string>).map(([k,v]) => `${k}: ${v}`).join('\n')
    : String(value ?? '')

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          {title.replace(/_/g, ' ')}
        </h3>
        <CopyButton text={copyText} />
      </div>

      {isArray && (
        <ul className="space-y-1">
          {(value as any[]).map((item, i) => (
            <li key={i} className="text-sm text-gray-300 bg-gray-800/50 rounded px-3 py-2">
              {typeof item === 'string' ? item : JSON.stringify(item)}
            </li>
          ))}
        </ul>
      )}

      {isObject && (
        <table className="w-full text-sm">
          <tbody>
            {Object.entries(value as Record<string,string>).map(([k, v]) => (
              <tr key={k} className="border-b border-gray-800/60 last:border-0">
                <td className="py-1.5 pr-4 text-gray-500 font-medium w-40">{k}</td>
                <td className="py-1.5 text-gray-300">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!isArray && !isObject && (
        <p className="text-sm text-gray-300 bg-gray-800/50 rounded px-3 py-2 whitespace-pre-wrap leading-relaxed">
          {String(value ?? '')}
        </p>
      )}
    </div>
  )
}

interface Props {
  result: Record<string, any>
  platform: string
}

export default function ResultCard({ result, platform: _ }: Props) {
  const copyAll = () => {
    const text = Object.entries(result).map(([k, v]) => {
      const label = k.toUpperCase()
      if (Array.isArray(v)) return `${label}\n${v.join('\n')}`
      if (v && typeof v === 'object') return `${label}\n${Object.entries(v).map(([a,b]) => `${a}: ${b}`).join('\n')}`
      return `${label}\n${v}`
    }).join('\n\n')
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="card space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-white">Generated Listing</h2>
        <button onClick={copyAll} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
          <Copy size={13} /> Copy All
        </button>
      </div>
      {Object.entries(result).map(([key, value]) => (
        <Section key={key} title={key} value={value} />
      ))}
    </div>
  )
}
