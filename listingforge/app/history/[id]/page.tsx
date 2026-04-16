import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ResultCard from '@/components/ResultCard'
import Link from 'next/link'
import { ArrowLeft, ImageIcon, Type } from 'lucide-react'

function getTitle(g: any): string {
  const input = (g.input ?? {}) as Record<string, string>
  if (input.product_name?.trim()) return input.product_name.trim()
  if (input.brand_name?.trim()) return `${input.brand_name.trim()} (photo)`
  if (input.usp?.trim()) return `${input.usp.slice(0, 40).trim()}...`
  return g.mode === 'image' ? 'Photo listing' : 'Listing'
}

export default async function HistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const [{ data: profile }, { data: gen }] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin.from('generations')
      .select('id, platform, language, mode, input, output, credits_used, created_at')
      .eq('id', id)
      .eq('user_id', user.id)
      .single(),
  ])

  if (!gen) notFound()

  const title = getTitle(gen)
  const date  = new Date(gen.created_at).toLocaleString()

  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/dashboard"
            className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 transition-colors">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              {gen.mode === 'image'
                ? <ImageIcon size={14} className="text-gray-500" />
                : <Type size={14} className="text-gray-500" />}
              <h1 className="font-semibold text-white">{title}</h1>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {gen.platform} · {gen.language} · {date} · {gen.credits_used ?? 1} credit{(gen.credits_used ?? 1) > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {gen.output ? (
          <ResultCard result={gen.output} platform={gen.platform} />
        ) : (
          <div className="card text-gray-500 text-sm">No output saved for this generation.</div>
        )}

        <div className="flex justify-between items-center pt-2">
          <Link href="/dashboard" className="btn-secondary text-sm py-2 px-4">
            ← Back to Dashboard
          </Link>
          <Link
            href={`/generate?from=${gen.id}`}
            className="btn-primary text-sm py-2 px-4">
            Regenerate ↻
          </Link>
        </div>
      </main>
    </>
  )
}
