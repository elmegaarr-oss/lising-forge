import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import SeasonalClient from './SeasonalClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Seasonal Refresh — ListingForge' }

export default async function SeasonalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('credits').eq('id', user.id).single()
  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Seasonal Refresh</h1>
          <p className="text-gray-400 text-sm">
            Update your existing listing for seasonal promotions — holidays, summer sales, back-to-school and more. <span className="text-brand">1 credit</span>.
          </p>
        </div>
        <SeasonalClient initialCredits={profile?.credits ?? 0} />
      </main>
    </>
  )
}
