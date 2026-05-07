"use client"
import { useState } from "react"
import Navbar from "@/components/Navbar"
import UpgradeButton from "@/components/UpgradeButton"
import PlanBadge from "@/components/PlanBadge"
import { Shield, Copy, Check } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function RLScraftPage() {
  const { data: sub } = useSWR("/api/me/subscription?service=rlscraft", fetcher)
  const plan = sub?.plan ?? "free"

  const [description, setDescription] = useState("")
  const [table,       setTable       ] = useState("")
  const [role,        setRole        ] = useState("authenticated")
  const [output,      setOutput      ] = useState<any>(null)
  const [busy,        setBusy        ] = useState(false)
  const [error,       setError       ] = useState("")
  const [copied,      setCopied      ] = useState(false)

  async function generate() {
    setBusy(true); setError(""); setOutput(null)
    try {
      const res  = await fetch("/api/rls/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, tableName: table, role }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setOutput(data)
    } catch (e: any) { setError(e.message) }
    finally { setBusy(false) }
  }

  function copySQL() {
    if (\!output) return
    navigator.clipboard.writeText(output.policies.join("\n\n"))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex-1 flex flex-col">
      <Navbar title="RLScraft" />
      <main className="p-6 flex-1 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield size={20} className="text-indigo-400" />
            <PlanBadge plan={plan} />
          </div>
          <UpgradeButton service="rlscraft" currentPlan={plan} />
        </div>

        <div className="space-y-3 max-w-xl">
          <input placeholder="Table name (e.g. posts)" value={table} onChange={e => setTable(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
          <select value={role} onChange={e => setRole(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none">
            <option value="authenticated">authenticated</option>
            <option value="anon">anon</option>
            <option value="service_role">service_role</option>
          </select>
          <textarea
            placeholder="Describe the policy in plain English…&#10;e.g. Users can only read their own rows. Admins can read everything."
            value={description} onChange={e => setDescription(e.target.value)}
            rows={5}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-200 resize-none focus:outline-none focus:border-indigo-500"
          />
          <button onClick={generate} disabled={busy || \!description || \!table}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors">
            <Shield size={14} /> {busy ? "Generating…" : "Generate Policies"}
          </button>
        </div>

        {output && (
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Generated SQL</h3>
              <button onClick={copySQL}
                className="inline-flex items-center gap-1 px-3 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-xs text-zinc-300 transition-colors">
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "Copied\!" : "Copy"}
              </button>
            </div>
            {output.policies.map((p: string, i: number) => (
              <pre key={i} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm text-green-400 overflow-x-auto">{p}</pre>
            ))}
            {output.explanation && (
              <p className="text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg p-3">{output.explanation}</p>
            )}
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}
      </main>
    </div>
  )
}
