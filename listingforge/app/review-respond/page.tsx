import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ReviewRespondClient from './ReviewRespondClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Review Responder — ListingForge' }

export default async function ReviewRespondPage() {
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
          <h1 className="text-2xl font-bold text-white mb-2">Review Responder</h1>
          <p className="text-gray-400 text-sm">
            Paste customer reviews and get professional, brand-consistent responses ready to publish. <span className="text-brand">1 credit</span>.
          </p>
        </div>
        <ReviewRespondClient initialCredits={profile?.credits ?? 0} />
      </main>
    </>
  )
}
