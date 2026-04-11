import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { CREDIT_PACKAGES } from '@/lib/nowpayments'
import { Zap, History, ShoppingCart } from 'lucide-react'
import BuyCredits from './BuyCredits'
import PaymentStatus from './PaymentStatus'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const [{ data: profile }, { data: generations }] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin.from('generations').select('id, platform, language, input, created_at')
      .eq('user_id', user.id).order('created_at', { ascending: false }).limit(20)
  ])

  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">

        {/* Payment status banner */}
        <Suspense fallback={null}>
          <PaymentStatus />
        </Suspense>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card flex items-center gap-4">
            <Zap className="text-brand" size={28} />
            <div>
              <p className="text-gray-400 text-sm">Credits</p>
              <p className="text-2xl font-bold text-white">{profile?.credits ?? 0}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4">
            <History className="text-green-400" size={28} />
            <div>
              <p className="text-gray-400 text-sm">Listings generated</p>
              <p className="text-2xl font-bold text-white">{generations?.length ?? 0}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4 justify-center">
            <Link href="/generate" className="btn-primary w-full text-center">
              + New Listing
            </Link>
          </div>
        </div>

        {/* Buy Credits */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <ShoppingCart size={18} className="text-brand" /> Buy Credits
          </h2>
          <BuyCredits packages={CREDIT_PACKAGES} />
        </div>

        {/* History */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Recent Generations</h2>
          {!generations?.length ? (
            <p className="text-gray-500 text-sm">No generations yet.</p>
          ) : (
            <div className="divide-y divide-gray-800">
              {generations.map((g: any) => (
                <div key={g.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white">{(g.input as any).product_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {g.platform} · {g.language} · {new Date(g.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </>
  )
}
