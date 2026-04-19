import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import AllPlatformsClient from './AllPlatformsClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'All Platforms — ListingForge' }

export default async function AllPlatformsPage() {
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
          <h1 className="text-2xl font-bold text-white mb-2">All Platforms at Once</h1>
          <p className="text-gray-400 text-sm">
            Generate optimised listings for Amazon, Shopify, Etsy, eBay, and Wildberries simultaneously — one product, five ready-to-publish listings. <span className="text-brand">3 credits</span>.
          </p>
        </div>
        <AllPlatformsClient initialCredits={profile?.credits ?? 0} />
      </main>
    </>
  )
}
