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
  const [{ data: profile }, { count: paymentCount }] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin.from('payments')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'completed'),
  ])

  const isPaidUser = (paymentCount ?? 0) > 0

  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div className="card">
          <GenerateClient initialCredits={profile?.credits ?? 0} isPaidUser={isPaidUser} />
        </div>
        <AiDisclaimer />
      </main>
    </>
  )
}
