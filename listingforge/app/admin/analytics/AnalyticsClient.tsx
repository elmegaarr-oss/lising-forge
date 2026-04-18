'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'

interface Payment {
  id: string; user_id: string; email: string; package_id: string | null
  credits: number; amount_usd: number | null; status: string; created_at: string
}
interface DayStat { date: string; revenue: number; count: number }

interface Props {
  payments: Payment[]
  dayStats: DayStat[]
  totalRevenue: number
  totalUsers: number
  totalGens: number
  topSpenders: { email: string; user_id: string; total: number; count: number }[]
  packageBreakdown: { package_id: string; count: number; revenue: number }[]
}

export default function AnalyticsClient({
  payments, dayStats, totalRevenue, totalUsers, totalGens, topSpenders, packageBreakdown,
}: Props) {
  const [search, setSearch]       = useState('')
  const [statusFilter, setStatus] = useState('all')
  const [pkgFilter, setPkg]       = useState('all')
  const [dateFrom, setDateFrom]   = useState('')
  const [dateTo, setDateTo]       = useState('')

  const filtered = useMemo(() => {
    return payments.filter(p => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (pkgFilter !== 'all' && (p.package_id ?? 'unknown') !== pkgFilter) return false
      if (search) {
        const q = search.toLowerCase()
        if (!p.email.toLowerCase().includes(q) && !p.id.includes(q)) return false
      }
      if (dateFrom && p.created_at < dateFrom) return false
      if (dateTo && p.created_at > dateTo + 'T23:59:59') return false
      return true
    })
  }, [payments, search, statusFilter, pkgFilter, dateFrom, dateTo])

  const filteredRevenue = filtered
    .filter(p => p.status === 'completed')
    .reduce((s, p) => s + (p.amount_usd ?? 0), 0)

  // Bar chart: last 30 days
  const maxRevenue = Math.max(...dayStats.map(d => d.revenue), 1)
  const allPackages = Array.from(new Set(payments.map(p => p.package_id ?? 'unknown')))

  const statusColor: Record<string, string> = {
    completed: 'bg-green-900/30 text-green-400 border-green-700/40',
    pending:   'bg-yellow-900/30 text-yellow-400 border-yellow-700/30',
    failed:    'bg-red-900/20 text-red-400 border-red-700/30',
    expired:   'bg-gray-800 text-gray-500 border-gray-700/40',
  }

  return (
    <div className="space-y-8">
      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Revenue', value: '$' + totalRevenue.toFixed(2), sub: 'all time' },
          { label: 'Total Users',   value: totalUsers,   sub: 'registered' },
          { label: 'Generations',   value: totalGens,    sub: 'all time' },
          { label: 'ARPU',          value: totalUsers > 0 ? '$' + (totalRevenue / totalUsers).toFixed(2) : '—', sub: 'avg revenue/user' },
        ].map(k => (
          <div key={k.label} className="card text-center py-4">
            <p className="text-gray-500 text-xs mb-1">{k.label}</p>
            <p className="text-2xl font-bold text-white">{k.value}</p>
            <p className="text-gray-600 text-xs mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Revenue chart: last 30 days */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-white">Revenue — Last 30 Days</h2>
        <div className="flex items-end gap-1 h-32">
          {dayStats.map(d => (
            <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
              <div
                className="w-full bg-brand/40 hover:bg-brand/70 rounded-t transition-colors cursor-default"
                style={{ height: `${Math.max(4, (d.revenue / maxRevenue) * 100)}%` }}
              />
              {/* tooltip */}
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:block z-10 whitespace-nowrap bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-white pointer-events-none">
                {d.date.slice(5)}<br />${d.revenue.toFixed(2)} · {d.count} payments
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-600">
          <span>{dayStats[0]?.date.slice(5)}</span>
          <span>{dayStats[dayStats.length - 1]?.date.slice(5)}</span>
        </div>
      </div>

      {/* Package breakdown + Top spenders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card space-y-3">
          <h2 className="font-semibold text-white">Package Breakdown</h2>
          <div className="space-y-2">
            {packageBreakdown.map(p => (
              <div key={p.package_id} className="flex items-center justify-between text-sm">
                <span className="text-gray-300 font-mono text-xs">{p.package_id}</span>
                <div className="flex gap-3 text-xs text-gray-500">
                  <span>{p.count}×</span>
                  <span className="text-green-400">${p.revenue.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {packageBreakdown.length === 0 && <p className="text-gray-600 text-xs">No completed payments yet</p>}
          </div>
        </div>

        <div className="card space-y-3">
          <h2 className="font-semibold text-white">Top Spenders</h2>
          <div className="space-y-2">
            {topSpenders.map((s, i) => (
              <div key={s.user_id} className="flex items-center justify-between text-sm">
                <span className="text-xs text-gray-500 w-5">{i + 1}.</span>
                <Link href={`/admin/user/${s.user_id}`} className="flex-1 text-brand hover:underline text-xs truncate mx-2">
                  {s.email}
                </Link>
                <div className="flex gap-3 text-xs text-gray-500 shrink-0">
                  <span>{s.count} payments</span>
                  <span className="text-green-400">${s.total.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {topSpenders.length === 0 && <p className="text-gray-600 text-xs">No completed payments yet</p>}
          </div>
        </div>
      </div>

      {/* Payments table with filters */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-semibold text-white">Payments</h2>
          <span className="text-xs text-gray-500">
            {filtered.length} rows · <span className="text-green-400">${filteredRevenue.toFixed(2)} completed</span>
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <input
            type="text" placeholder="Search email or ID…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="input text-sm py-1.5 px-3 flex-1 min-w-[180px]"
          />
          <select value={statusFilter} onChange={e => setStatus(e.target.value)} className="input text-sm py-1.5 px-3">
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="expired">Expired</option>
          </select>
          <select value={pkgFilter} onChange={e => setPkg(e.target.value)} className="input text-sm py-1.5 px-3">
            <option value="all">All packages</option>
            {allPackages.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input text-sm py-1.5 px-3" title="From date" />
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input text-sm py-1.5 px-3" title="To date" />
          {(search || statusFilter !== 'all' || pkgFilter !== 'all' || dateFrom || dateTo) && (
            <button onClick={() => { setSearch(''); setStatus('all'); setPkg('all'); setDateFrom(''); setDateTo('') }}
              className="text-xs text-gray-500 hover:text-white px-2">
              Clear
            </button>
          )}
        </div>

        {/* Table */}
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
              {filtered.slice(0, 200).map(p => (
                <tr key={p.id} className="hover:bg-gray-800/30">
                  <td className="py-2 pr-3 text-xs">
                    <Link href={`/admin/user/${p.user_id}`} className="text-brand hover:underline">{p.email}</Link>
                  </td>
                  <td className="py-2 pr-3 text-gray-300 text-xs">{p.package_id ?? '—'}</td>
                  <td className="py-2 pr-3 text-right text-gray-300 text-xs">${p.amount_usd?.toFixed(2) ?? '—'}</td>
                  <td className="py-2 pr-3 text-right text-gray-300 text-xs">{p.credits}</td>
                  <td className="py-2 pr-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor[p.status] ?? 'bg-gray-800 text-gray-500 border-gray-700/40'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-2 text-gray-500 text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-gray-600 text-sm">No payments match the filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 200 && (
          <p className="text-xs text-gray-600">Showing first 200 of {filtered.length} rows. Use filters to narrow down.</p>
        )}
      </div>
    </div>
  )
}
