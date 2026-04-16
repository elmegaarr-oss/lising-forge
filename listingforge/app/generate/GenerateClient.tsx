'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import GenerateForm from '@/components/GenerateForm'
import ResultCard from '@/components/ResultCard'

interface Props { initialCredits: number }

export default function GenerateClient({ initialCredits: _ }: Props) {
  const router = useRouter()
  const [result, setResult]     = useState<any>(null)
  const [platform, setPlatform] = useState('amazon')

  return (
    <>
      <GenerateForm
        onPlatformChange={setPlatform}
        onResult={(data) => {
          setResult(data)
          // scroll to result smoothly
          setTimeout(() => {
            document.getElementById('listing-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 100)
        }}
        onNoCredits={() => router.push('/dashboard?buy=true')}
      />
      {result && (
        <div id="listing-result" className="mt-8 pt-8 border-t border-gray-800">
          <ResultCard result={result} platform={platform} />
        </div>
      )}
    </>
  )
}
