"use client"
import { useState } from "react"
import Navbar from "@/components/Navbar"
import UpgradeButton from "@/components/UpgradeButton"
import PlanBadge from "@/components/PlanBadge"
import { Code2, Play } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function LegacyMigrationPage() {
  const { data: sub } = useSWR("/api/me/subscription?service=legacy_migration", fetcher)
  const plan = sub?.plan ?? "free"

  const [code,   setCode  ] = useState("// Paste legacy code here…")
  const [target, setTarget] = useState("typescript")
  const [output, setOutput] = useState("")
  const [busy,   setBusy  ] = useState(false)
  const [error,  setError ] = useState("")

  async function migrate() {
    setBusy(true); setError(""); setOutput("")
    try {
      const res = await fetch("/api/legacy/migrate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ code, targetLanguage: target, framework: "next15" }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error ?? "Migration failed")
      setOutput(data.migratedCode)
    } catch (e: any) { setError(e.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="flex-1 flex flex-col">
      <Navbar title="Legacy Migration" />
      <main className="p-6 flex-1 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Code2 size={20} className="text-indigo-400" />
            <span className="text-sm text-zinc-400">Plan:</span>
            <PlanBadge plan={plan} />
          </div>
          <UpgradeButton service="legacy_migration" currentPlan={plan} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400 uppercase tracking-wider">Source code</label>
            <textarea
              value={code}
              onChange={e => setCode(e.target.value)}
              rows={18}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm font-mono text-zinc-200 resize-none focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400 uppercase tracking-wider">Migrated output</label>
            <textarea
              readOnly
              value={output || (busy ? "Migrating…" : "")}
              rows={18}
              placeholder="Output will appear here"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm font-mono text-zinc-500 resize-none focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <select
            value={target}
            onChange={e => setTarget(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none"
          >
            <option value="typescript">TypeScript</option>
            <option value="go">Go</option>
            <option value="python">Python</option>
            <option value="rust">Rust</option>
          </select>
          <button
            onClick={migrate}
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
          >
            <Play size={14} /> {busy ? "Running…" : "Migrate"}
          </button>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>
      </main>
    </div>
  )
}
