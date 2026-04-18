'use client'
import { useState, useMemo } from 'react'
import { Clock, Filter, ChevronDown, ChevronUp, Copy, Check, Zap, Image as ImageIcon, X } from 'lucide-react'
import ResultCard from '@/components/ResultCard'

const PLATFORM_ICONS: Record<string, string> = {
  amazon: '🛒', shopify: '🏪', etsy: '🎨', ebay: '📦',
  wildberries: '🫐', general: '🌐',
}

interface Generation {
  id: string
  platform: string
  language: string
  mode: string
  credits_used: number
  input: Record<string, any>
  output: Record<string, any>
  created_at: string
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={e => { e.stopPropagation(); navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
      className="p-1 rounded text-gray-600 hover:text-gray-300 transition-colors"
      title="Copy title">
      {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
    </button>
  )
}

export default function HistoryClient({ generations }: { generations: Generation[] }) {
  const [platform, setPlatform] = useState('all')
  const [mode, setMode]         = useState('all')
  const [search, setSearch]     = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const platforms = useMemo(() => ['all', ...Array.from(new Set(generations.map(g => g.platform)))], [generations])

  const filtered = useMemo(() => generations.filter(g => {
    if (platform !== 'all' && g.platform !== platform) return false
    if (mode !== 'all' && g.mode !== mode) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const title = (g.output?.title ?? '').toLowerCase()
      const product = (g.input?.product_name ?? g.input?.product ?? '').toLowerCase()
      if (!title.includes(q) && !product.includes(q)) return false
    }
    return true
  }), [generations, platform, mode, search])

  if (generations.length === 0) {
    return (
      <div className="card text-center py-16">
        <Clock size={36} className="mx-auto text-gray-700 mb-4" />
        <p className="text-gray-400 font-medium">No generations yet</p>
        <p className="text-gray-600 text-sm mt-1">Generate your first listing to see it here.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 text-gray-500">
          <Filter size={14} />
          <span className="text-xs">Filter:</span>
        </div>

        <input
          type="text" placeholder="Search by title or product..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="input text-sm py-1.5 w-64"
        />

        <select value={platform} onChange={e => setPlatform(e.target.value)}
          className="input text-sm py-1.5 w-36">
          {platforms.map(p => (
            <option key={p} value={p}>{p === 'all' ? 'All platforms' : `${PLATFORM_ICONS[p] ?? ''} ${p}`}</option>
          ))}
        </select>

        <select value={mode} onChange={e => setMode(e.target.value)}
          className="input text-sm py-1.5 w-32">
          <option value="all">All modes</option>
          <option value="text">Text</option>
          <option value="image">Photo</option>
          <option value="auto">Auto</option>
          <option value="optimize">Optimize</option>
          <option value="analyze">Reviews</option>
          <option value="compete">Compete</option>
        </select>

        {(search || platform !== 'all' || mode !== 'all') && (
          <button onClick={() => { setSearch(''); setPlatform('all'); setMode('all') }}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors">
            <X size={12} /> Clear
          </button>
        )}

        <span className="text-xs text-gray-600 ml-auto">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
              <th className="text-left px-4 py-3">Product / Title</th>
              <th className="text-left px-4 py-3 hidden sm:table-cell">Platform</th>
              <th className="text-left px-4 py-3 hidden md:table-cell">Mode</th>
              <th className="text-right px-4 py-3 hidden sm:table-cell">Credits</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="px-4 py-3 w-8"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {filtered.map(g => {
              const title   = g.output?.title ?? g.input?.product_name ?? g.input?.product ?? '—'
              const isOpen  = expanded === g.id
              return [
                <tr
                  key={g.id}
                  onClick={() => setExpanded(isOpen ? null : g.id)}
                  className="hover:bg-gray-800/30 cursor-pointer transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium truncate max-w-xs" title={title}>{title}</p>
                        <p className="text-gray-600 text-xs truncate mt-0.5">
                          {g.input?.product_name || g.input?.product || g.language}
                        </p>
                      </div>
                      <CopyBtn text={title} />
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs text-gray-400">
                      {PLATFORM_ICONS[g.platform] ?? '🌐'} {g.platform}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${
                      g.mode === 'image' ? 'bg-purple-900/20 text-purple-400 border-purple-700/30' :
                      g.mode === 'auto'  ? 'bg-indigo-900/20 text-indigo-400 border-indigo-700/30' :
                      'bg-gray-800 text-gray-500 border-gray-700/40'
                    }`}>
                      {g.mode === 'image' ? <ImageIcon size={10} /> : <Zap size={10} />}
                      {g.mode}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right hidden sm:table-cell">
                    <span className="text-xs text-gray-500">{g.credits_used}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-gray-500">{formatDate(g.created_at)}</span>
                  </td>
                  <td className="px-4 py-3">
                    {isOpen
                      ? <ChevronUp size={14} className="text-gray-500" />
                      : <ChevronDown size={14} className="text-gray-500" />}
                  </td>
                </tr>,
                isOpen && (
                  <tr key={`${g.id}-detail`}>
                    <td colSpan={6} className="px-4 py-4 bg-gray-900/50">
                      <ResultCard result={g.output} platform={g.platform} />
                    </td>
                  </tr>
                )
              ]
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-10 text-gray-600 text-sm">No results match your filters.</div>
        )}
      </div>
    </div>
  )
}
