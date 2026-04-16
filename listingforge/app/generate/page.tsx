import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import GenerateClient from './GenerateClient'
import AiDisclaimer from '@/components/AiDisclaimer'

export default async function GeneratePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles').select('credits').eq('id', user.id).single()

  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Generate Listing</h1>
          <p className="text-gray-400 mt-1">Fill in product details and get an optimized listing with title variants instantly.</p>
        </div>
        <div className="card">
          <GenerateClient initialCredits={profile?.credits ?? 0} />
        </div>
        <AiDisclaimer />
      </main>
    </>
  )
}
