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

function Section({ title, content }: { title: string; content: string | string[] }) {
  const text = Array.isArray(content) ? content.join('\n') : content
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{title}</h3>
        <CopyButton text={text} />
      </div>
      {Array.isArray(content) ? (
        <ul className="space-y-1">
          {content.map((item, i) => (
            <li key={i} className="text-sm text-gray-300 bg-gray-800/50 rounded px-3 py-2">{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-300 bg-gray-800/50 rounded px-3 py-2 whitespace-pre-wrap leading-relaxed">{content}</p>
      )}
    </div>
  )
}

interface Props {
  result: Record<string, any>
  platform: string
}

export default function ResultCard({ result, platform }: Props) {
  const copyAll = () => {
    const text = Object.entries(result)
      .map(([k, v]) => `${k.toUpperCase()}\n${Array.isArray(v) ? v.join('\n') : v}`)
      .join('\n\n')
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
        <Section
          key={key}
          title={key.replace(/_/g, ' ')}
          content={value as string | string[]}
        />
      ))}
    </div>
  )
}
