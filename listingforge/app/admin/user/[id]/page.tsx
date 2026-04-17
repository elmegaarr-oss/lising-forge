import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/admin'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { ArrowLeft, Zap, ShoppingCart, FileText } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'User — Admin' }

export default async function AdminUserPage({ params: rawParams }: { params: Promise<{ id: string }> }) {
  const params = await rawParams
  const supabase = await createClient()
  const { data: { user: me } } = await supabase.auth.getUser()
  if (!me || !isAdmin(me.email)) redirect('/')

  const admin = createAdminClient()
  const userId = params.id

  const [
    { data: profile },
    { data: generations },
    { data: payments },
    { data: { user: authUser } },
  ] = await Promise.all([
    admin.from('profiles').select('id, credits, created_at').eq('id', userId).single(),
    admin.from('generations').select('id, platform, language, mode, credits_used, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    admin.from('payments').select('id, package_id, credits, amount_usd, status, created_at').eq('user_id', userId).order('created_at', { ascending: false }),
    admin.auth.admin.getUserById(userId),
  ])

  if (!profile) redirect('/admin')

  const email = authUser?.email ?? userId
  const isBanned = authUser?.banned_until && new Date(authUser.banned_until) > new Date()
  const totalSpent = payments?.filter((p: any) => p.status === 'completed').reduce((s: number, p: any) => s + (p.amount_usd ?? 0), 0) ?? 0
  const totalCreditsUsed = generations?.reduce((s: number, g: any) => s + (g.credits_used ?? 1), 0) ?? 0

  return (
    <>
      <Navbar credits={0} />
      <main className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <Link href="/admin" className="flex items-center gap-2 text-gray-500 hover:text-white text-sm transition-colors">
          <ArrowLeft size={14} /> Back to Admin
        </Link>

        <div className="card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-white font-semibold text-lg">{email}</p>
            <p className="text-gray-500 text-xs mt-0.5">ID: {userId}</p>
            <p className="text-gray-500 text-xs">Joined: {new Date(profile.created_at).toLocaleDateString()}</p>
          </div>
          {isBanned && (
            <span className="text-xs px-2 py-1 rounded-full bg-red-900/30 text-red-400 border border-red-700/40">Banned</span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: <Zap size={16} className="text-brand" />, label: 'Credits left', value: profile.credits },
            { icon: <FileText size={16} className="text-blue-400" />, label: 'Generations', value: generations?.length ?? 0 },
            { icon: <ShoppingCart size={16} className="text-green-400" />, label: 'Total spent', value: '$' + totalSpent.toFixed(2) },
            { icon: <Zap size={16} className="text-purple-400" />, label: 'Credits used', value: totalCreditsUsed },
          ].map(s => (
            <div key={s.label} className="card flex items-center gap-3 py-3">
              {s.icon}
              <div>
                <p className="text-gray-500 text-xs">{s.label}</p>
                <p className="text-white font-bold">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card space-y-3">
          <h2 className="font-semibold text-white">Payments ({payments?.length ?? 0})</h2>
          {!payments?.length ? (
            <p className="text-gray-500 text-sm">No payments yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left pb-2 pr-3">Package</th>
                  <th className="text-right pb-2 pr-3">USD</th>
                  <th className="text-right pb-2 pr-3">Credits</th>
                  <th className="text-left pb-2 pr-3">Status</th>
                  <th className="text-left pb-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {payments.map((p: any) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-3 text-gray-300 text-xs">{p.package_id ?? '-'}</td>
                    <td className="py-2 pr-3 text-right text-gray-300 text-xs">${p.amount_usd?.toFixed(2) ?? '-'}</td>
                    <td className="py-2 pr-3 text-right text-gray-300 text-xs">{p.credits}</td>
                    <td className="py-2 pr-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        p.status === 'completed' ? 'bg-green-900/30 text-green-400 border-green-700/40' :
                        p.status === 'pending' ? 'bg-yellow-900/30 text-yellow-400 border-yellow-700/30' :
                        'bg-gray-800 text-gray-500 border-gray-700/40'
                      }`}>{p.status}</span>
                    </td>
                    <td className="py-2 text-gray-500 text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card space-y-3">
          <h2 className="font-semibold text-white">Generations ({generations?.length ?? 0})</h2>
          {!generations?.length ? (
            <p className="text-gray-500 text-sm">No generations yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left pb-2 pr-3">Platform</th>
                  <th className="text-left pb-2 pr-3">Language</th>
                  <th className="text-left pb-2 pr-3">Mode</th>
                  <th className="text-right pb-2 pr-3">Credits</th>
                  <th className="text-left pb-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {generations.map((g: any) => (
                  <tr key={g.id}>
                    <td className="py-2 pr-3 text-gray-300 text-xs">{g.platform}</td>
                    <td className="py-2 pr-3 text-gray-300 text-xs">{g.language}</td>
                    <td className="py-2 pr-3 text-gray-500 text-xs">{g.mode ?? 'text'}</td>
                    <td className="py-2 pr-3 text-right text-gray-300 text-xs">{g.credits_used ?? 1}</td>
                    <td className="py-2 text-gray-500 text-xs">{new Date(g.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </>
  )
}
