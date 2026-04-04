'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import GenerateForm from '@/components/GenerateForm'
import ResultCard from '@/components/ResultCard'

interface Props { initialCredits: number }

export default function GenerateClient({ initialCredits }: Props) {
  const router = useRouter()
  const [result, setResult] = useState<any>(null)
  const [platform, setPlatform] = useState('amazon')

  return (
    <>
      <GenerateForm
        onResult={(data, _credits) => setResult(data)}
        onNoCredits={() => router.push('/dashboard?buy=true')}
      />
      {result && (
        <div className="mt-8">
          <ResultCard result={result} platform={platform} />
        </div>
      )}
    </>
  )
}
