import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ToolClient from './ToolClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Review Analyzer — ListingForge' }

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const admin = createAdminClient()
  const [{ data: profile }, { count: paidCount }] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin.from('payments').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'completed'),
  ])
  const isPaid = (paidCount ?? 0) > 0
  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Review Analyzer</h1>
          <p className="text-gray-400 text-sm">Paste buyer reviews from Amazon, Wildberries, or any marketplace. AI extracts pain points and rewrites your listing to close every objection. 1 credit.</p>
        </div>
        <ToolClient initialCredits={profile?.credits ?? 0} isPaid={isPaid} />
      </main>
    </>
  )
}
