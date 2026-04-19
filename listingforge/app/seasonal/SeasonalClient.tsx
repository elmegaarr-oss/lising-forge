'use client'
import { useState, useRef } from 'react'
import { Loader2, Sparkles, AlertCircle } from 'lucide-react'
import ResultCard from '@/components/ResultCard'
import { useI18n } from '@/lib/i18n/context'

const PLATFORMS = ['amazon','shopify','etsy','ebay','wildberries','general']
const LANGUAGES = ['English','Russian','German','French','Spanish','Chinese','Japanese','Arabic']

const SEASONS = [
  { id: 'spring',       emoji: '🌸', en: 'Spring',         ru: 'Весна',         desc_en: 'Fresh starts, flowers, outdoor', desc_ru: 'Свежесть, цветение, природа' },
  { id: 'summer',       emoji: '☀️', en: 'Summer',         ru: 'Лето',          desc_en: 'Sun, heat, vacations',          desc_ru: 'Солнце, жара, отдых' },
  { id: 'autumn',       emoji: '🍂', en: 'Autumn',         ru: 'Осень',         desc_en: 'Harvest, cozy vibes',            desc_ru: 'Урожай, уют, тепло' },
  { id: 'winter',       emoji: '❄️', en: 'Winter',         ru: 'Зима',          desc_en: 'Cozy, warmth, hygge',           desc_ru: 'Уют, тепло, гигге' },
  { id: 'christmas',    emoji: '🎄', en: 'Christmas',      ru: 'Рождество',     desc_en: 'Gift giving, festive',          desc_ru: 'Подарки, праздник' },
  { id: 'new_year',     emoji: '🎆', en: 'New Year',       ru: 'Новый год',     desc_en: 'Goals, celebration',            desc_ru: 'Цели, праздник' },
  { id: 'valentines',   emoji: '💝', en: "Valentine's",    ru: 'День влюблённых',desc_en: 'Love, gifts, romance',          desc_ru: 'Любовь, романтика' },
  { id: 'blackfriday',  emoji: '🖤', en: 'Black Friday',   ru: 'Чёрная пятница',desc_en: 'Best deals, savings',           desc_ru: 'Скидки, акции' },
  { id: 'backtoschool', emoji: '✏️', en: 'Back to School', ru: 'К школе',       desc_en: 'Students, productivity',        desc_ru: 'Учёба, школьники' },
  { id: 'halloween',    emoji: '🎃', en: 'Halloween',      ru: 'Хэллоуин',     desc_en: 'Spooky, fun, costumes',         desc_ru: 'Страшно, весело' },
]

export default function SeasonalClient({ initialCredits, isPaid = false }: { initialCredits: number; isPaid?: boolean }) {
  const { t, locale } = useI18n()
  const [platform, setPlatform] = useState('amazon')
  const [language, setLanguage] = useState('English')
  const [season, setSeason]     = useState('christmas')
  const [listing, setListing]   = useState('')
  const [loading, setLoading]   = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError]       = useState('')
  const [result, setResult]     = useState<any>(null)
  const [credits, setCredits]   = useState(initialCredits)
  const abortRef = useRef<AbortController | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!listing.trim()) { setError(t('seasonal.err.empty')); return }
    setLoading(true); setError(''); setProgress(t('common.starting')); setResult(null)
    const abort = new AbortController(); abortRef.current = abort
    try {
      const res = await fetch('/api/seasonal-refresh', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, language, season, existingListing: listing }),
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
          else if (ev.type === 'result') { setResult(ev.output); setCredits(ev.credits_left); return }
          else if (ev.type === 'error') { throw new Error(ev.error) }
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') setError(e.message || t('common.err.unknown'))
    } finally { setLoading(false); setProgress('') }
  }

  const sel = SEASONS.find(s => s.id === season)
  const seasonLabel = sel ? (locale === 'ru' ? sel.ru : sel.en) : season

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">{t('common.platform')}</label>
            <select value={platform} onChange={e => setPlatform(e.target.value)}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand">
              {PLATFORMS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">{t('common.language')}</label>
            <select value={language} onChange={e => setLanguage(e.target.value)}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand">
              {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-2 font-medium">{t('seasonal.season.label')}</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SEASONS.map(s => (
              <button key={s.id} type="button" onClick={() => setSeason(s.id)}
                className={`text-left px-3 py-2.5 rounded-lg border text-sm transition-all ${season === s.id ? 'border-brand bg-brand/10 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-300'}`}>
                <span className="block font-medium">{s.emoji} {locale === 'ru' ? s.ru : s.en}</span>
                <span className="text-xs text-gray-500 leading-tight mt-0.5 block">{locale === 'ru' ? s.desc_ru : s.desc_en}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">{t('seasonal.listing.label')}</label>
          <textarea value={listing} onChange={e => setListing(e.target.value)} rows={8}
            placeholder={t('seasonal.listing.placeholder')}
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand resize-y" />
        </div>
      </div>
      {error && <div className="flex items-center gap-2 bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-400"><AlertCircle size={15} /> {error}</div>}
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs text-gray-500">{credits} {t('common.credits_remaining')}</span>
        <button type="submit" disabled={loading}
          className="btn-primary flex items-center gap-2 py-2.5 px-6 disabled:opacity-60">
          {loading ? <><Loader2 size={15} className="animate-spin" /> {progress || t('seasonal.submitting')}</> : <><Sparkles size={15} /> {t('seasonal.submit')} {sel?.emoji} {seasonLabel} {t('seasonal.submit.suffix')}</>}
        </button>
      </div>
      {result && <ResultCard result={result} platform={platform} showImageGen={false} isPaid={isPaid} />}
    </form>
  )
}
