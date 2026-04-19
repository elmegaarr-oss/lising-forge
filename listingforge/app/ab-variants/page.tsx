import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ABVariantsClient from './ABVariantsClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'A/B Listing Variants — ListingForge' }

export default async function ABVariantsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('credits').eq('id', user.id).single()
  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">A/B Listing Variants</h1>
          <p className="text-gray-400 text-sm">
            Get 3 strategically different versions of your listing — Technical, Lifestyle, and Value-focused — to split-test and find your highest converter. <span className="text-brand">2 credits</span>.
          </p>
        </div>
        <ABVariantsClient initialCredits={profile?.credits ?? 0} />
      </main>
    </>
  )
}
