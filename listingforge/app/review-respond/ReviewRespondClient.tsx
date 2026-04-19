'use client'
import { useState, useRef } from 'react'
import { Loader2, Plus, Trash2, MessageSquare, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'

const LANGUAGES = ['English','Russian','German','French','Spanish','Chinese','Japanese','Arabic']
type ReviewEntry = { text: string; rating: number }

function ReviewRow({ entry, idx, onChange, onRemove, placeholder }: {
  entry: ReviewEntry; idx: number; placeholder: string
  onChange: (v: ReviewEntry) => void; onRemove: () => void
}) {
  return (
    <div className="card space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-gray-500 font-medium">#{idx + 1}</span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map(s => (
              <button key={s} type="button" onClick={() => onChange({ ...entry, rating: s })}
                className={`text-base transition-colors ${s <= entry.rating ? 'text-yellow-400' : 'text-gray-600 hover:text-yellow-600'}`}>★</button>
            ))}
          </div>
          {idx > 0 && (
            <button type="button" onClick={onRemove} className="text-gray-600 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
          )}
        </div>
      </div>
      <textarea value={entry.text} onChange={e => onChange({ ...entry, text: e.target.value })}
        rows={3} placeholder={placeholder}
        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand resize-y" />
    </div>
  )
}

type ResponseEntry = { review: string; rating: number; response: string }

export default function ReviewRespondClient({ initialCredits }: { initialCredits: number }) {
  const { t } = useI18n()
  const [productName, setProductName] = useState('')
  const [language, setLanguage]       = useState('English')
  const [reviews, setReviews]         = useState<ReviewEntry[]>([{ text: '', rating: 5 }])
  const [loading, setLoading]         = useState(false)
  const [progress, setProgress]       = useState('')
  const [error, setError]             = useState('')
  const [results, setResults]         = useState<ResponseEntry[]>([])
  const [credits, setCredits]         = useState(initialCredits)
  const abortRef = useRef<AbortController | null>(null)

  const updateReview = (i: number, v: ReviewEntry) => setReviews(r => r.map((x, j) => j === i ? v : x))
  const removeReview = (i: number) => setReviews(r => r.filter((_, j) => j !== i))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const filled = reviews.filter(r => r.text.trim())
    if (!productName.trim()) { setError(t('review.err.product')); return }
    if (!filled.length) { setError(t('review.err.empty')); return }
    setLoading(true); setError(''); setProgress(t('common.starting')); setResults([])
    const abort = new AbortController(); abortRef.current = abort
    try {
      const res = await fetch('/api/review-respond', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName, language, reviews: filled }),
        signal: abort.signal,
      })
      if (res.status === 402) { setError(t('common.nocredits')); return }
      if (res.status === 429) { const d = await res.json(); setError(d.error ?? t('common.ratelimit')); return }
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || `HTTP ${res.status}`) }
      const reader = res.body!.getReader(); const dec = new TextDecoder(); let buf = ''
      while (true) {
        const { done, value } = await reader.read(); if (done) break
        buf += dec.decode(value, { stream: true })
        const lines = buf.split('\n'); buf = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          let ev: any; try { ev = JSON.parse(line.slice(6)) } catch { continue }
          if (ev.type === 'status') setProgress(ev.message ?? '')
          else if (ev.type === 'result') { setResults(ev.output?.responses ?? []); setCredits(ev.credits_left); return }
          else if (ev.type === 'error') { throw new Error(ev.error) }
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') setError(e.message || t('common.err.unknown'))
    } finally { setLoading(false); setProgress('') }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">{t('review.product.label')}</label>
          <input value={productName} onChange={e => setProductName(e.target.value)}
            placeholder={t('review.product.placeholder')}
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">{t('review.lang.label')}</label>
          <select value={language} onChange={e => setLanguage(e.target.value)}
            className="bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand">
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {reviews.map((entry, i) => (
          <ReviewRow key={i} entry={entry} idx={i} placeholder={t('review.placeholder')}
            onChange={v => updateReview(i, v)} onRemove={() => removeReview(i)} />
        ))}
        {reviews.length < 25 && (
          <button type="button" onClick={() => setReviews(r => [...r, { text: '', rating: 5 }])}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-brand transition-colors px-2 py-1.5">
            <Plus size={14} /> {t('review.add')} ({reviews.length}/25)
          </button>
        )}
      </div>

      {error && <div className="flex items-center gap-2 bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-400"><AlertCircle size={15} /> {error}</div>}

      <div className="flex items-center justify-between gap-4">
        <span className="text-xs text-gray-500">{credits} {t('common.credits_remaining')}</span>
        <button type="submit" disabled={loading}
          className="btn-primary flex items-center gap-2 py-2.5 px-6 disabled:opacity-60">
          {loading ? <><Loader2 size={15} className="animate-spin" /> {progress || t('review.submitting')}</> : <><MessageSquare size={15} /> {t('review.submit')}</>}
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-white font-semibold">{t('review.results.title')}</h2>
          {results.map((item, i) => <ResponseCard key={i} item={item} idx={i} reviewLabel={t('review.card.review')} responseLabel={t('review.card.response')} />)}
        </div>
      )}
    </form>
  )
}

function ResponseCard({ item, idx, reviewLabel, responseLabel }: { item: any; idx: number; reviewLabel: string; responseLabel: string }) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(true)
  const copy = () => { navigator.clipboard.writeText(item.response); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between gap-2 cursor-pointer" onClick={() => setExpanded(e => !e)}>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400">#{idx + 1}</span>
          <span className="text-yellow-400 text-sm">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span>
        </div>
        {expanded ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
      </div>
      {expanded && (
        <>
          <div className="bg-gray-800/40 rounded-lg px-3 py-2.5 border border-gray-700/50">
            <p className="text-xs text-gray-500 mb-1 font-medium">{reviewLabel}</p>
            <p className="text-sm text-gray-300 leading-relaxed">{item.review}</p>
          </div>
          <div className="bg-brand/5 rounded-lg px-3 py-2.5 border border-brand/20 relative">
            <p className="text-xs text-brand mb-1 font-medium">{responseLabel}</p>
            <p className="text-sm text-white leading-relaxed pr-16">{item.response}</p>
            <button onClick={copy} className="absolute top-2.5 right-2.5 text-xs px-2.5 py-1 rounded-md border border-gray-700 text-gray-400 hover:border-brand hover:text-brand transition-colors">
              {copied ? '✓' : 'Copy'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
