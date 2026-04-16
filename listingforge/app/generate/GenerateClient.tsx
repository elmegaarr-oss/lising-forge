'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import GenerateForm from '@/components/GenerateForm'
import ResultCard from '@/components/ResultCard'
import { RefreshCw, Zap, Lock, AlertCircle } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'
import Link from 'next/link'

interface Props {
  initialCredits: number
  isPaidUser: boolean
}

export default function GenerateClient({ initialCredits, isPaidUser }: Props) {
  const router = useRouter()
  const { t } = useI18n()
  const [result, setResult]         = useState<any>(null)
  const [platform, setPlatform]     = useState('amazon')
  const [credits, setCredits]       = useState(initialCredits)
  const [key, setKey]               = useState(0)
  const [cooldown, setCooldown]     = useState(0) // seconds remaining
  const [rateLimitMsg, setRateLimitMsg] = useState('')

  // Countdown timer for cooldown
  useEffect(() => {
    if (cooldown <= 0) return
    const id = setInterval(() => setCooldown(c => Math.max(0, c - 1)), 1000)
    return () => clearInterval(id)
  }, [cooldown])

  const handleResult = (data: any, creditsLeft: number) => {
    setResult(data)
    setCredits(creditsLeft)
    setRateLimitMsg('')
    setTimeout(() => {
      document.getElementById('listing-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  const handleRateLimit = (msg: string, retryAfter: number) => {
    setRateLimitMsg(msg)
    setCooldown(retryAfter)
    document.getElementById('generate-form-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const regenerate = () => {
    setResult(null)
    setTimeout(() => {
      document.getElementById('generate-form-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)
  }

  const trialLeft  = Math.max(0, credits)
  const isTrial    = !isPaidUser

  return (
    <>
      {/* Header bar */}
      <div id="generate-form-top" className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h2 className="text-sm font-medium text-gray-400">{t('form.fill')}</h2>
        <div className="flex items-center gap-3">
          {isTrial && (
            <span className="text-xs px-2 py-1 rounded-full bg-yellow-900/30 border border-yellow-600/40 text-yellow-400">
              {t('form.trial.badge')}: {trialLeft} {trialLeft === 1 ? t('trial.remaining') : t('trial.remainingpl')}
            </span>
          )}
          <span className="flex items-center gap-1.5 text-sm">
            <Zap size={14} className="text-brand" />
            <span className="text-brand font-bold">{credits}</span>
            <span className="text-gray-500">{t('form.credits_left')}</span>
          </span>
        </div>
      </div>

      {/* Trial upgrade prompt */}
      {isTrial && credits === 0 && (
        <div className="mb-6 rounded-xl border border-yellow-600/30 bg-yellow-900/10 px-4 py-3 flex items-start gap-3">
          <AlertCircle size={16} className="text-yellow-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm text-yellow-300 font-medium">{t('err.nocredits')}</p>
            <p className="text-xs text-yellow-500 mt-0.5">{t('trial.upgrade')}</p>
            <Link href="/dashboard" className="inline-block mt-2 text-xs text-brand hover:underline">
              {t('dash.buy')} →
            </Link>
          </div>
        </div>
      )}

      {/* Cooldown bar */}
      {cooldown > 0 && (
        <div className="mb-4 rounded-lg border border-blue-600/30 bg-blue-900/10 px-4 py-3 flex items-center gap-3">
          <div className="w-6 h-6 rounded-full border-2 border-blue-400 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-blue-400">{cooldown}</span>
          </div>
          <span className="text-sm text-blue-300">{rateLimitMsg}</span>
        </div>
      )}

      <GenerateForm
        key={key}
        isPaidUser={isPaidUser}
        onPlatformChange={setPlatform}
        onResult={handleResult}
        onRateLimit={handleRateLimit}
        onNoCredits={() => router.push('/dashboard?buy=true')}
      />

      {result && (
        <div id="listing-result" className="mt-8 pt-8 border-t border-gray-800 space-y-4">
          <ResultCard result={result} platform={platform} />
          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={regenerate}
              className="btn-secondary flex items-center gap-2 text-sm py-2 px-4">
              <RefreshCw size={14} />
              {t('result.again')}
            </button>
            <button onClick={() => { setResult(null); setKey(k => k + 1) }}
              className="text-sm text-gray-500 hover:text-gray-300 transition-colors py-2 px-3">
              {t('result.clear')}
            </button>
          </div>
        </div>
      )}

      {/* Trial banner below form */}
      {isTrial && credits > 0 && (
        <div className="mt-6 rounded-xl border border-gray-700 bg-gray-800/40 px-4 py-3 flex items-center gap-3 text-sm">
          <Lock size={14} className="text-gray-500 shrink-0" />
          <span className="text-gray-400">{t('trial.upgrade')}</span>
          <Link href="/dashboard" className="ml-auto text-brand hover:underline shrink-0 text-xs">
            {t('dash.buy')} →
          </Link>
        </div>
      )}
    </>
  )
}
