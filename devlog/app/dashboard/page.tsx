"use client"
import { useState } from "react"
import Navbar from "@/components/Navbar"
import UpgradeButton from "@/components/UpgradeButton"
import PlanBadge from "@/components/PlanBadge"
import { BookOpen, RefreshCw, Send } from "lucide-react"
import useSWR, { mutate } from "swr"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function DevlogPage() {
  const { data: sub  } = useSWR("/api/me/subscription?service=devlog", fetcher)
  const { data: repos, mutate: refreshRepos } = useSWR("/api/devlog/repos", fetcher)
  const plan = sub?.plan ?? "free"

  const [owner,  setOwner ] = useState("")
  const [repo,   setRepo  ] = useState("")
  const [since,  setSince ] = useState("")
  const [result, setResult] = useState<any>(null)
  const [busy,   setBusy  ] = useState(false)
  const [pubBusy,setPubBusy] = useState(false)
  const [error,  setError ] = useState("")

  async function generate() {
    setBusy(true); setError(""); setResult(null)
    try {
      const res  = await fetch("/api/devlog/generate-changelog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner, repo, since: since || undefined }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setResult(data)
    } catch (e: any) { setError(e.message) }
    finally { setBusy(false) }
  }

  async function publish() {
    if (\!result) return
    setPubBusy(true); setError("")
    try {
      const res  = await fetch("/api/devlog/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryId: result.entryId }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      alert(`Published\! Slug: ${data.slug}`)
      refreshRepos()
    } catch (e: any) { setError(e.message) }
    finally { setPubBusy(false) }
  }

  return (
    <div className="flex-1 flex flex-col">
      <Navbar title="Devlog" />
      <main className="p-6 flex-1 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={20} className="text-indigo-400" />
            <PlanBadge plan={plan} />
          </div>
          <UpgradeButton service="devlog" currentPlan={plan} />
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3 max-w-xl">
          <h2 className="text-sm font-semibold text-white">Generate Changelog</h2>
          <div className="flex gap-2">
            <input placeholder="owner" value={owner} onChange={e => setOwner(e.target.value)}
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
            <input placeholder="repo" value={repo} onChange={e => setRepo(e.target.value)}
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
          </div>
          <input type="date" value={since} onChange={e => setSince(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-400 focus:outline-none focus:border-indigo-500" />
          <button onClick={generate} disabled={busy || \!owner || \!repo}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors">
            <RefreshCw size={14} /> {busy ? "Generating…" : "Generate"}
          </button>
        </div>

        {result && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4 max-w-2xl">
            <h3 className="font-semibold text-white">{result.title}</h3>
            <pre className="text-sm text-zinc-300 whitespace-pre-wrap">{result.changelog}</pre>
            <p className="text-xs text-zinc-500">Commits analysed: {result.commitCount}</p>
            <div className="flex items-center gap-3">
              <button onClick={publish} disabled={pubBusy || result.status === "published"}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-700 hover:bg-green-600 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors">
                <Send size={14} /> {pubBusy ? "Publishing…" : result.status === "published" ? "Published" : "Publish"}
              </button>
              {result.slug && (
                <a href={`/changelog/${result.slug}`} target="_blank" className="text-sm text-indigo-400 hover:underline">
                  /changelog/{result.slug}
                </a>
              )}
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

        {/* Recent changelogs */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-zinc-400">Recent changelogs</h2>
          {(repos?.repos ?? []).map((r: any) => (
            <div key={r.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm flex items-center justify-between">
              <span className="text-white">{r.owner}/{r.name}</span>
              <span className="text-zinc-500">{r.entry_count} entries</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
