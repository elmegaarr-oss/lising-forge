"use client"
import { useState } from "react"
import Navbar from "@/components/Navbar"
import UpgradeButton from "@/components/UpgradeButton"
import PlanBadge from "@/components/PlanBadge"
import { Scale, FileText, AlertTriangle } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function LegalAIPage() {
  const { data: sub } = useSWR("/api/me/subscription?service=legal_ai", fetcher)
  const plan = sub?.plan ?? "free"

  const [tab,      setTab     ] = useState<"contract"|"risks">("contract")
  const [text,     setText    ] = useState("")
  const [docType,  setDocType ] = useState("nda")
  const [parties,  setParties ] = useState("")
  const [output,   setOutput  ] = useState("")
  const [risks,    setRisks   ] = useState<any[]>([])
  const [busy,     setBusy    ] = useState(false)
  const [error,    setError   ] = useState("")

  async function generateContract() {
    setBusy(true); setError(""); setOutput("")
    try {
      const res  = await fetch("/api/legal/generate-contract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentType: docType, parties: parties.split(",").map(s => s.trim()), jurisdiction: "US" }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setOutput(data.document)
    } catch (e: any) { setError(e.message) }
    finally { setBusy(false) }
  }

  async function checkRisks() {
    setBusy(true); setError(""); setRisks([])
    try {
      const res  = await fetch("/api/legal/check-risks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractText: text }),
      })
      const data = await res.json()
      if (\!res.ok) throw new Error(data.error)
      setRisks(data.risks ?? [])
    } catch (e: any) { setError(e.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="flex-1 flex flex-col">
      <Navbar title="Legal AI" />
      <main className="p-6 flex-1 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale size={20} className="text-indigo-400" />
            <PlanBadge plan={plan} />
          </div>
          <UpgradeButton service="legal_ai" currentPlan={plan} />
        </div>

        <div className="flex gap-2 border-b border-zinc-800 pb-2">
          {(["contract","risks"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${tab===t ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-white"}`}>
              {t === "contract" ? "Generate Contract" : "Check Risks"}
            </button>
          ))}
        </div>

        {tab === "contract" && (
          <div className="space-y-3 max-w-2xl">
            <select value={docType} onChange={e => setDocType(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none">
              <option value="nda">NDA</option>
              <option value="service_agreement">Service Agreement</option>
              <option value="employment">Employment Contract</option>
              <option value="privacy_policy">Privacy Policy</option>
            </select>
            <input placeholder="Parties (comma-separated)" value={parties} onChange={e => setParties(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
            <button onClick={generateContract} disabled={busy || \!parties}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors">
              <FileText size={14} /> {busy ? "Generating…" : "Generate"}
            </button>
            {output && <pre className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm text-zinc-200 whitespace-pre-wrap max-h-96 overflow-y-auto">{output}</pre>}
          </div>
        )}

        {tab === "risks" && (
          <div className="space-y-3 max-w-2xl">
            <textarea placeholder="Paste contract text here…" value={text} onChange={e => setText(e.target.value)}
              rows={10} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-200 resize-none focus:outline-none focus:border-indigo-500" />
            <button onClick={checkRisks} disabled={busy || \!text}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors">
              <AlertTriangle size={14} /> {busy ? "Analysing…" : "Analyse Risks"}
            </button>
            <div className="space-y-2">
              {risks.map((r, i) => (
                <div key={i} className={`p-3 rounded-lg border text-sm ${r.severity==="high" ? "border-red-700 bg-red-900/20 text-red-300" : r.severity==="medium" ? "border-yellow-700 bg-yellow-900/20 text-yellow-300" : "border-zinc-700 bg-zinc-900 text-zinc-300"}`}>
                  <span className="font-semibold uppercase text-xs">{r.severity}</span> — {r.description}
                </div>
              ))}
              {risks.length === 0 && \!busy && text && <p className="text-zinc-500 text-sm">Click Analyse to check for risks.</p>}
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}
      </main>
    </div>
  )
}
