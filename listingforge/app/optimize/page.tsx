import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { createAdminClient } from '@/lib/supabase/server'
import OptimizerClient from './OptimizerClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Listing Optimizer — ListingForge' }

export default async function OptimizePage() {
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
          <h1 className="text-2xl font-bold text-white mb-2">Listing Optimizer</h1>
          <p className="text-gray-400 text-sm">
            Paste any existing product listing — AI analyzes weaknesses and rewrites it for maximum ranking and conversions. 1 credit.
          </p>
        </div>
        <OptimizerClient initialCredits={profile?.credits ?? 0} isPaid={isPaid} />
      </main>
    </>
  )
}
