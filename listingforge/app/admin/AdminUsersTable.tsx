'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Ban, CheckCircle, Plus, Minus, ExternalLink, Search } from 'lucide-react'

interface User {
  id: string
  email: string
  credits: number
  created_at: string
  banned: boolean
}

export default function AdminUsersTable({ users: initial }: { users: User[] }) {
  const [users, setUsers] = useState(initial)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState<string | null>(null)
  const [creditInputs, setCreditInputs] = useState<Record<string, string>>({})

  const filtered = users.filter(u =>
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const banUser = async (userId: string, action: 'ban' | 'unban') => {
    setLoading(userId + action)
    const res = await fetch('/api/admin/ban', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action }),
    })
    if (res.ok) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, banned: action === 'ban' } : u))
    }
    setLoading(null)
  }

  const addCredits = async (userId: string) => {
    const val = parseInt(creditInputs[userId] ?? '0')
    if (!val || isNaN(val)) return
    setLoading(userId + 'credits')
    const res = await fetch('/api/admin/credits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, delta: val }),
    })
    if (res.ok) {
      const data = await res.json()
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, credits: data.credits } : u))
      setCreditInputs(prev => ({ ...prev, [userId]: '' }))
    }
    setLoading(null)
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-white">Users ({users.length})</h2>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search email..."
            className="input pl-8 py-1.5 text-xs w-52"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
              <th className="text-left pb-2 pr-3">Email</th>
              <th className="text-right pb-2 pr-3">Credits</th>
              <th className="text-left pb-2 pr-3">Joined</th>
              <th className="text-left pb-2 pr-3">Status</th>
              <th className="text-left pb-2 pr-3">Add/Remove Credits</th>
              <th className="text-left pb-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {filtered.map(u => (
              <tr key={u.id} className={`hover:bg-gray-800/30 ${u.banned ? 'opacity-50' : ''}`}>
                <td className="py-2 pr-3 text-xs">
                  <Link href={`/admin/user/${u.id}`} className="text-brand hover:underline flex items-center gap-1">
                    {u.email} <ExternalLink size={10} />
                  </Link>
                </td>
                <td className="py-2 pr-3 text-right font-mono text-white text-xs">{u.credits}</td>
                <td className="py-2 pr-3 text-gray-500 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="py-2 pr-3">
                  {u.banned
                    ? <span className="text-xs px-2 py-0.5 rounded-full bg-red-900/30 text-red-400 border border-red-700/40">Banned</span>
                    : <span className="text-xs px-2 py-0.5 rounded-full bg-green-900/30 text-green-400 border border-green-700/40">Active</span>
                  }
                </td>
                <td className="py-2 pr-3">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      placeholder="e.g. 10"
                      value={creditInputs[u.id] ?? ''}
                      onChange={e => setCreditInputs(prev => ({ ...prev, [u.id]: e.target.value }))}
                      className="input w-20 py-1 text-xs text-center"
                    />
                    <button
                      onClick={() => addCredits(u.id)}
                      disabled={loading === u.id + 'credits'}
                      title="Apply (positive = add, negative = remove)"
                      className="p-1.5 rounded-md bg-brand/20 text-brand hover:bg-brand/30 transition-colors disabled:opacity-40"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </td>
                <td className="py-2">
                  {u.banned ? (
                    <button
                      onClick={() => banUser(u.id, 'unban')}
                      disabled={loading === u.id + 'unban'}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-green-900/20 text-green-400 hover:bg-green-900/40 transition-colors disabled:opacity-40"
                    >
                      <CheckCircle size={12} /> Unban
                    </button>
                  ) : (
                    <button
                      onClick={() => banUser(u.id, 'ban')}
                      disabled={loading === u.id + 'ban'}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-red-900/20 text-red-400 hover:bg-red-900/40 transition-colors disabled:opacity-40"
                    >
                      <Ban size={12} /> Ban
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
