import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { CREDIT_PACKAGES } from '@/lib/nowpayments'
import { Zap, History, ShoppingCart, CreditCard, Image as ImageIcon, ExternalLink } from 'lucide-react'
import BuyCredits from './BuyCredits'
import PaymentStatus from './PaymentStatus'

/** Get a human-readable title from a generation record regardless of mode */
function getGenerationTitle(g: any): string {
  const input = (g.input ?? {}) as Record<string, string>
  // text mode
  if (input.product_name?.trim()) return input.product_name.trim()
  // image mode with brand
  if (input.brand_name?.trim()) return `${input.brand_name.trim()} (photo)`
  // image mode with notes
  if (input.usp?.trim()) return `${input.usp.slice(0, 40).trim()}... (photo)`
  // fallback
  return g.mode === 'image' ? 'Photo listing' : 'Untitled listing'
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const [{ data: profile }, { data: generations }] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin.from('generations')
      .select('id, platform, language, mode, input, credits_used, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
  ])

  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">

        {/* Payment status banner (success / cancelled / pending from query params) */}
        <Suspense fallback={null}>
          <PaymentStatus />
        </Suspense>

        {/* Card payments temporarily unavailable banner */}
        <div className="flex items-start gap-3 rounded-xl border border-yellow-600/40 bg-yellow-900/15 px-4 py-3 text-sm text-yellow-300">
          <CreditCard size={16} className="mt-0.5 shrink-0 opacity-80" />
          <span>
            <strong>Card payments are temporarily unavailable.</strong>{' '}
            You can still pay with cryptocurrency. We apologize for the inconvenience.
          </span>
        </div>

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
            <p className="text-gray-500 text-sm">No generations yet. <Link href="/generate" className="text-brand hover:underline">Create your first listing →</Link></p>
          ) : (
            <div className="divide-y divide-gray-800">
              {generations.map((g: any) => (
                <Link key={g.id} href={`/history/${g.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-gray-800/40 -mx-4 px-4 rounded-lg transition-colors group">
                  <div className="flex items-center gap-2 min-w-0">
                    {g.mode === 'image'
                      ? <ImageIcon size={14} className="text-gray-500 shrink-0" />
                      : <div className="w-3.5 h-3.5 shrink-0" />}
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate group-hover:text-brand transition-colors">
                        {getGenerationTitle(g)}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {g.platform} · {g.language} · {new Date(g.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-gray-600">{g.credits_used ?? 1}cr</span>
                    <ExternalLink size={13} className="text-gray-600 group-hover:text-brand transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </main>
    </>
  )
}
