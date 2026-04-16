'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import GenerateForm from '@/components/GenerateForm'
import ResultCard from '@/components/ResultCard'
import { RefreshCw, Zap } from 'lucide-react'

interface Props { initialCredits: number }

export default function GenerateClient({ initialCredits }: Props) {
  const router = useRouter()
  const [result, setResult]     = useState<any>(null)
  const [platform, setPlatform] = useState('amazon')
  const [credits, setCredits]   = useState(initialCredits)
  const [key, setKey]           = useState(0) // increment to reset form

  const handleResult = (data: any, creditsLeft: number) => {
    setResult(data)
    setCredits(creditsLeft)
    setTimeout(() => {
      document.getElementById('listing-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  const regenerate = () => {
    setResult(null)
    setTimeout(() => {
      document.getElementById('generate-form-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)
  }

  return (
    <>
      {/* Live credits badge */}
      <div id="generate-form-top" className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-medium text-gray-400">Fill in product details</h2>
        <span className="flex items-center gap-1.5 text-sm">
          <Zap size={14} className="text-brand" />
          <span className="text-brand font-bold">{credits}</span>
          <span className="text-gray-500">credits left</span>
        </span>
      </div>

      <GenerateForm
        key={key}
        onPlatformChange={setPlatform}
        onResult={handleResult}
        onNoCredits={() => router.push('/dashboard?buy=true')}
      />

      {result && (
        <div id="listing-result" className="mt-8 pt-8 border-t border-gray-800 space-y-4">
          <ResultCard result={result} platform={platform} />

          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={regenerate}
              className="btn-secondary flex items-center gap-2 text-sm py-2 px-4">
              <RefreshCw size={14} />
              Generate Again (new result)
            </button>
            <button onClick={() => { setResult(null); setKey(k => k + 1) }}
              className="text-sm text-gray-500 hover:text-gray-300 transition-colors py-2 px-3">
              Clear & start over
            </button>
          </div>
        </div>
      )}
    </>
  )
}
