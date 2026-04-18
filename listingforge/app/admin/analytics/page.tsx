import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/admin'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AnalyticsClient from './AnalyticsClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Analytics — Admin' }

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isAdmin(user.email)) redirect('/')

  const admin = createAdminClient()

  // Fetch everything in parallel
  const [
    { data: paymentsRaw },
    { count: totalUsers },
    { count: totalGens },
  ] = await Promise.all([
    admin.from('payments')
      .select('id, user_id, package_id, credits, amount_usd, status, created_at')
      .order('created_at', { ascending: false })
      .limit(1000),
    admin.from('profiles').select('id', { count: 'exact', head: true }),
    admin.from('generations').select('id', { count: 'exact', head: true }),
  ])

  // Get auth user emails
  const { data: { users: authUsers } } = await admin.auth.admin.listUsers({ perPage: 200 })
  const emailMap: Record<string, string> = {}
  authUsers?.forEach((u: any) => { emailMap[u.id] = u.email ?? u.id.slice(0, 8) + '...' })

  const payments = (paymentsRaw ?? []).map((p: any) => ({
    ...p,
    email: emailMap[p.user_id] ?? p.user_id.slice(0, 8) + '...',
  }))

  // Revenue by day (last 30 days)
  const now = new Date()
  const dayStats = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (29 - i))
    const dateStr = d.toISOString().slice(0, 10)
    const dayPayments = payments.filter(
      (p: any) => p.status === 'completed' && p.created_at.slice(0, 10) === dateStr
    )
    return {
      date: dateStr,
      revenue: dayPayments.reduce((s: number, p: any) => s + (p.amount_usd ?? 0), 0),
      count: dayPayments.length,
    }
  })

  const completedPayments = payments.filter((p: any) => p.status === 'completed')
  const totalRevenue = completedPayments.reduce((s: number, p: any) => s + (p.amount_usd ?? 0), 0)

  // Package breakdown
  const pkgMap: Record<string, { count: number; revenue: number }> = {}
  completedPayments.forEach((p: any) => {
    const k = p.package_id ?? 'unknown'
    if (!pkgMap[k]) pkgMap[k] = { count: 0, revenue: 0 }
    pkgMap[k].count++
    pkgMap[k].revenue += p.amount_usd ?? 0
  })
  const packageBreakdown = Object.entries(pkgMap)
    .map(([package_id, v]) => ({ package_id, ...v }))
    .sort((a, b) => b.revenue - a.revenue)

  // Top spenders
  const spenderMap: Record<string, { email: string; user_id: string; total: number; count: number }> = {}
  completedPayments.forEach((p: any) => {
    if (!spenderMap[p.user_id]) spenderMap[p.user_id] = { email: p.email, user_id: p.user_id, total: 0, count: 0 }
    spenderMap[p.user_id].total += p.amount_usd ?? 0
    spenderMap[p.user_id].count++
  })
  const topSpenders = Object.values(spenderMap)
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)

  return (
    <>
      <Navbar credits={0} />
      <main className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="text-gray-500 hover:text-white transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <span className="text-xs text-gray-600">last 1000 payments loaded</span>
        </div>

        <AnalyticsClient
          payments={payments}
          dayStats={dayStats}
          totalRevenue={totalRevenue}
          totalUsers={totalUsers ?? 0}
          totalGens={totalGens ?? 0}
          topSpenders={topSpenders}
          packageBreakdown={packageBreakdown}
        />
      </main>
    </>
  )
}
