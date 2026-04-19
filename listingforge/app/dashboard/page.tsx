import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { CREDIT_PACKS, MONTHLY_PLANS } from '@/lib/nowpayments'
import { Zap, History, ShoppingCart, Image as ImageIcon, ExternalLink, Layers, MessageSquare, RefreshCw, GitBranch, FileSearch, Swords, BarChart2, Upload } from 'lucide-react'
import BuyCredits from './BuyCredits'
import ActivePaymentBanner from './ActivePaymentBanner'
import PaymentHistory from './PaymentHistory'
import PaymentStatus from './PaymentStatus'
import PaymentRecovery from './PaymentRecovery'
import ReferralSection from './ReferralSection'
import TelegramConnect from './TelegramConnect'

function getGenerationTitle(g: any): string {
  const input = (g.input ?? {}) as Record<string, string>
  if (input.product_name?.trim()) return input.product_name.trim()
  if (input.brand_name?.trim()) return `${input.brand_name.trim()} (photo)`
  if (input.usp?.trim()) return `${input.usp.slice(0, 40).trim()}... (photo)`
  return g.mode === 'image' ? 'Photo listing' : 'Untitled listing'
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const [{ data: profile }, { data: generations }, { count: totalGenerations }, { data: payments }] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin.from('generations')
      .select('id, platform, language, mode, input, credits_used, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
    admin.from('generations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id),
    admin.from('payments')
      .select('id, package_id, amount_usd, credits, status, created_at, pay_currency')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  return (
    <>
      <Navbar credits={profile?.credits ?? 0} />
      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">

        <Suspense fallback={null}>
          <PaymentStatus />
        </Suspense>

        <PaymentRecovery />

        <ActivePaymentBanner />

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
              <p className="text-2xl font-bold text-white">{totalGenerations ?? 0}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4 justify-center">
            <Link href="/generate" className="btn-primary w-full text-center">
              + New Listing
            </Link>
          </div>
        </div>

        {/* Welcome banner for new users */}
        {(totalGenerations ?? 0) === 0 && (profile?.credits ?? 0) > 0 && (
          <div className="rounded-xl border border-brand/30 bg-brand/5 px-5 py-4">
            <p className="text-white font-semibold mb-1">👋 Welcome! Your 3 free credits are ready</p>
            <p className="text-gray-400 text-sm mb-3">Generate your first listing in under 30 seconds — no setup needed.</p>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link href="/generate" className="btn-primary py-2 px-4 text-sm flex items-center gap-1.5">
                <Zap size={14} /> Generate a listing
              </Link>
              <Link href="/score" className="btn-secondary py-2 px-4 text-sm">
                Score an existing listing (free)
              </Link>
            </div>
          </div>
        )}

        {/* Quick-access tools */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Zap size={18} className="text-brand" /> Tools
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link href="/generate"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <Zap size={20} className="text-brand" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">Generate</span>
              <span className="text-xs text-gray-600">1 credit</span>
            </Link>
            <Link href="/all-platforms"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <Layers size={20} className="text-brand" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">All Platforms</span>
              <span className="text-xs text-gray-600">3 credits</span>
            </Link>
            <Link href="/optimize"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <FileSearch size={20} className="text-purple-400" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">Optimize</span>
              <span className="text-xs text-gray-600">1 credit</span>
            </Link>
            <Link href="/ab-variants"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <GitBranch size={20} className="text-purple-400" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">A/B Variants</span>
              <span className="text-xs text-gray-600">2 credits</span>
            </Link>
            <Link href="/review-respond"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <MessageSquare size={20} className="text-green-400" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">Review Respond</span>
              <span className="text-xs text-gray-600">1 credit</span>
            </Link>
            <Link href="/seasonal"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <RefreshCw size={20} className="text-orange-400" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">Seasonal</span>
              <span className="text-xs text-gray-600">1 credit</span>
            </Link>
            <Link href="/compete"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <Swords size={20} className="text-red-400" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">Compete</span>
              <span className="text-xs text-gray-600">2 credits</span>
            </Link>
            <Link href="/score"
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-700 hover:border-brand/50 hover:bg-brand/5 transition-all group text-center">
              <BarChart2 size={20} className="text-blue-400" />
              <span className="text-xs text-gray-300 group-hover:text-white font-medium">Score</span>
              <span className="text-xs text-gray-600">free</span>
            </Link>
          </div>
        </div>

        {/* Buy Credits */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <ShoppingCart size={18} className="text-brand" /> Buy Credits
          </h2>
          <BuyCredits packs={CREDIT_PACKS} plans={MONTHLY_PLANS} />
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
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Payment History */}
        <PaymentHistory payments={payments ?? []} />

        {/* Referral */}
        <ReferralSection />

        {/* Telegram */}
        <TelegramConnect />

      </main>
    </>
  )
}
