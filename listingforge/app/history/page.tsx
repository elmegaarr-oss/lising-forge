import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import HistoryClient from './HistoryClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'History — ListingForge' }

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const [
    { data: profile },
    { data: generations },
  ] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin
      .from('generations')
      .select('id, platform, language, mode, credits_used, input, output, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100),
  ])

  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-1">Generation History</h1>
          <p className="text-gray-400 text-sm">Your last 100 listings — click any row to view the full result.</p>
        </div>
        <HistoryClient generations={generations ?? []} />
      </main>
    </>
  )
}
