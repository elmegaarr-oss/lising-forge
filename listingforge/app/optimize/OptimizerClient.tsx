'use client'
import { useState, useRef, useEffect } from 'react'
import { Loader2, Sparkles, AlertCircle, Zap, RefreshCw } from 'lucide-react'
import ResultCard from '@/components/ResultCard'
import { useI18n } from '@/lib/i18n/context'

const PLATFORMS = ['amazon','shopify','etsy','ebay','wildberries','general']
const LANGUAGES = ['English','Russian','German','French','Spanish','Chinese','Japanese','Arabic']
const TONES = ['professional','casual','luxury','playful']

export default function OptimizerClient({ initialCredits, isPaid = false }: { initialCredits: number; isPaid?: boolean }) {
  const { t } = useI18n()
  const [platform, setPlatform]       = useState('amazon')
  const [language, setLanguage]       = useState('English')
  const [tone, setTone]               = useState('professional')
  const [existingListing, setListing] = useState('')
  const [loading, setLoading]         = useState(false)
  const [progressMsg, setProgressMsg] = useState('')
  const [error, setError]             = useState('')
  const [result, setResult]           = useState<any>(null)
  const [credits, setCredits]         = useState(initialCredits)
  const [cooldown, setCooldown]       = useState(0)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setInterval(() => setCooldown(c => Math.max(0, c - 1)), 1000)
    return () => clearInterval(id)
  }, [cooldown])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!existingListing.trim()) { setError(t('opt.err.empty')); return }
    setLoading(true); setError(''); setProgressMsg(t('common.starting'))
    const abort = new AbortController(); abortRef.current = abort
    try {
      const res = await fetch('/api/optimize', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, language, tone, existingListing }),
        signal: abort.signal,
      })
      if (res.status === 429) { const d = await res.json(); setCooldown(d.retry_after ?? 10); setError(d.error ?? t('common.ratelimit')); return }
      if (res.status === 402) { setError(t('common.nocredits')); return }
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || `HTTP ${res.status}`) }
      const reader = res.body!.getReader(); const decoder = new TextDecoder(); let buffer = ''
      while (true) {
        const { done, value } = await reader.read(); if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n'); buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          let ev: any; try { ev = JSON.parse(line.slice(6)) } catch { continue }
          if (ev.type === 'status') setProgressMsg(ev.message ?? '')
          else if (ev.type === 'result') { setResult(ev.output); setCredits(ev.credits_left); return }
          else if (ev.type === 'error') throw new Error(ev.error)
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') setError(err.message || t('common.err.unknown'))
    } finally { setLoading(false); setProgressMsg(''); abortRef.current = null }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1.5 text-sm">
        <Zap size={14} className="text-brand" />
        <span className="text-brand font-bold">{credits}</span>
        <span className="text-gray-500">{t('common.credits_remaining')}</span>
      </div>

      {!result ? (
        <form onSubmit={handleSubmit} className="space-y-5 card">
          <div>
            <label className="label">{t('common.platform')}</label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {PLATFORMS.map(p => (
                <button key={p} type="button" onClick={() => setPlatform(p)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${platform === p ? 'border-brand bg-brand/10 text-brand' : 'border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('common.language')}</label>
              <select value={language} onChange={e => setLanguage(e.target.value)} className="input">
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('opt.tone')}</label>
              <select value={tone} onChange={e => setTone(e.target.value)} className="input">
                {TONES.map(t2 => <option key={t2} value={t2}>{t(`form.tone.${t2}` as any)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">
              {t('opt.listing.label')} *
              <span className="text-gray-500 text-xs ml-2">{t('opt.listing.hint')}</span>
            </label>
            <textarea required rows={10} placeholder={t('opt.listing.placeholder')}
              value={existingListing} onChange={e => setListing(e.target.value)}
              className="input resize-none font-mono text-xs" />
            <p className="text-xs text-gray-600 mt-1">{existingListing.length}/4000</p>
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}
          {cooldown > 0 && (
            <div className="flex items-center gap-3 rounded-lg border border-blue-600/30 bg-blue-900/10 px-4 py-3 text-sm text-blue-300">
              <span className="w-6 h-6 rounded-full border-2 border-blue-400 flex items-center justify-center text-xs font-bold">{cooldown}</span>
              {t('common.ratelimit')}
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
                <div className="h-full animate-progress rounded-full bg-brand" />
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-400">
                  <Loader2 size={14} className="animate-spin" /> {progressMsg}
                </span>
                <button type="button" onClick={() => { abortRef.current?.abort(); setLoading(false) }}
                  className="text-xs text-gray-500 hover:text-gray-300">{t('common.cancel')}</button>
              </div>
            </div>
          ) : (
            <button type="submit" disabled={credits < 1}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-40">
              <Sparkles size={18} /> {t('opt.submit')}
            </button>
          )}
        </form>
      ) : (
        <div className="space-y-4">
          <ResultCard result={result} platform={platform} isPaid={isPaid} />
          <button onClick={() => setResult(null)}
            className="btn-secondary flex items-center gap-2 text-sm py-2 px-4">
            <RefreshCw size={14} /> {t('opt.again')}
          </button>
        </div>
      )}
    </div>
  )
}
