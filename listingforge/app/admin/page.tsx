import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/admin'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import AdminUsersTable from './AdminUsersTable'
import { BarChart2 } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Admin' }

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isAdmin(user.email)) redirect('/')

  const admin = createAdminClient()

  const [
    { data: profiles },
    { data: payments },
    { count: userCount },
    { count: genCount },
    { count: pendingPayments },
  ] = await Promise.all([
    admin.from('profiles').select('id, credits, created_at').order('created_at', { ascending: false }).limit(100),
    admin.from('payments').select('id, user_id, package_id, credits, amount_usd, status, provider, created_at').order('created_at', { ascending: false }).limit(50),
    admin.from('profiles').select('id', { count: 'exact', head: true }),
    admin.from('generations').select('id', { count: 'exact', head: true }),
    admin.from('payments').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  const { data: { users: authUsers } } = await admin.auth.admin.listUsers({ perPage: 100 })
  const emailMap: Record<string, string> = {}
  const bannedSet = new Set<string>()
  authUsers?.forEach((u: any) => {
    emailMap[u.id] = u.email ?? u.id
    if (u.banned_until && new Date(u.banned_until) > new Date()) bannedSet.add(u.id)
  })

  const completedPayments = payments?.filter((p: any) => p.status === 'completed') ?? []
  const totalRevenue = completedPayments.reduce((s: number, p: any) => s + (p.amount_usd ?? 0), 0)

  const users = (profiles ?? []).map((p: any) => ({
    id: p.id,
    email: emailMap[p.id] ?? p.id.slice(0, 8) + '...',
    credits: p.credits,
    created_at: p.created_at,
    banned: bannedSet.has(p.id),
  }))

  return (
    <>
      <Navbar credits={0} />
      <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
          <div className="flex items-center gap-3">
            <Link href="/admin/analytics" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-brand transition-colors border border-gray-700 hover:border-brand/50 rounded-lg px-3 py-1.5">
              <BarChart2 size={13} /> Analytics
            </Link>
            <span className="text-xs text-gray-500">{user.email}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Users', value: userCount ?? 0 },
            { label: 'Generations', value: genCount ?? 0 },
            { label: 'Paid', value: completedPayments.length },
            { label: 'Pending', value: pendingPayments ?? 0, warn: (pendingPayments ?? 0) > 0 },
            { label: 'Revenue', value: '$' + totalRevenue.toFixed(2) },
          ].map(s => (
            <div key={s.label} className={`card text-center py-3 ${s.warn ? 'border-yellow-700/50' : ''}`}>
              <p className="text-gray-500 text-xs mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.warn ? 'text-yellow-400' : 'text-white'}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <AdminUsersTable users={users} />

        <div className="card space-y-3">
          <h2 className="font-semibold text-white">Recent Payments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left pb-2 pr-3">User</th>
                  <th className="text-left pb-2 pr-3">Package</th>
                  <th className="text-right pb-2 pr-3">USD</th>
                  <th className="text-right pb-2 pr-3">Credits</th>
                  <th className="text-left pb-2 pr-3">Status</th>
                  <th className="text-left pb-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {payments?.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-800/30">
                    <td className="py-2 pr-3 text-xs">
                      <Link href={`/admin/user/${p.user_id}`} className="text-brand hover:underline">
                        {emailMap[p.user_id] ?? p.user_id.slice(0, 8) + '...'}
                      </Link>
                    </td>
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
          </div>
        </div>
      </main>
    </>
  )
}
