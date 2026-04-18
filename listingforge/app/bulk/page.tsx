import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar'
import BulkClient from './BulkClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Bulk Generator — ListingForge' }

export default async function BulkPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) redirect('/login')

  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('credits').eq('id', user.id).single()
  const credits = profile?.credits ?? 0

  return (
    <>
      <Navbar credits={credits} />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Bulk Generator</h1>
          <p className="text-gray-400 text-sm">
            Upload a CSV with multiple products — generate listings for all of them at once. 1 credit per product.
          </p>
        </div>
        <BulkClient initialCredits={credits} />
      </main>
    </>
  )
}
