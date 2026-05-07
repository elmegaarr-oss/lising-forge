"use client"
import { useState } from "react"
import Navbar from "@/components/Navbar"
import UpgradeButton from "@/components/UpgradeButton"
import PlanBadge from "@/components/PlanBadge"
import { Bot, Plus, Play, Trash2 } from "lucide-react"
import useSWR, { mutate } from "swr"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function AgentOrchestratorPage() {
  const { data: sub }    = useSWR("/api/me/subscription?service=agent_orchestrator", fetcher)
  const { data: agents, mutate: refresh } = useSWR("/api/agent/list", fetcher)
  const plan = sub?.plan ?? "free"

  const [name,   setName  ] = useState("")
  const [prompt, setPrompt] = useState("")
  const [model,  setModel ] = useState("gpt-4o")
  const [busy,   setBusy  ] = useState(false)
  const [simOut, setSimOut ] = useState<Record<string, string>>({})

  async function createAgent() {
    setBusy(true)
    await fetch("/api/agent/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body:   JSON.stringify({ name, systemPrompt: prompt, model }),
    })
    setName(""); setPrompt(""); setBusy(false)
    refresh()
  }

  async function simulate(agentId: string) {
    const input = window.prompt("Test input for agent:")
    if (\!input) return
    const res  = await fetch("/api/agent/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body:   JSON.stringify({ agentId, input }),
    })
    const data = await res.json()
    setSimOut(prev => ({ ...prev, [agentId]: data.output ?? data.error }))
  }

  return (
    <div className="flex-1 flex flex-col">
      <Navbar title="Agent Orchestrator" />
      <main className="p-6 flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bot size={20} className="text-indigo-400" />
            <PlanBadge plan={plan} />
          </div>
          <UpgradeButton service="agent_orchestrator" currentPlan={plan} />
        </div>

        {/* Create */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">New Agent</h2>
          <input
            placeholder="Agent name"
            value={name} onChange={e => setName(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
          <textarea
            placeholder="System prompt…"
            value={prompt} onChange={e => setPrompt(e.target.value)}
            rows={4}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 resize-none focus:outline-none focus:border-indigo-500"
          />
          <div className="flex items-center gap-3">
            <select
              value={model} onChange={e => setModel(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none"
            >
              <option value="gpt-4o">gpt-4o</option>
              <option value="gpt-4o-mini">gpt-4o-mini</option>
            </select>
            <button
              onClick={createAgent} disabled={busy || \!name}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus size={14} /> {busy ? "Creating…" : "Create"}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="space-y-3">
          {(agents?.agents ?? []).map((a: any) => (
            <div key={a.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">{a.name}</span>
                <span className="text-xs text-zinc-500">{a.model}</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3 line-clamp-2">{a.system_prompt}</p>
              {simOut[a.id] && (
                <pre className="text-xs bg-zinc-800 rounded p-2 mb-2 text-green-400 overflow-x-auto">{simOut[a.id]}</pre>
              )}
              <button
                onClick={() => simulate(a.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-xs text-white transition-colors"
              >
                <Play size={12} /> Simulate
              </button>
            </div>
          ))}
          {(agents?.agents ?? []).length === 0 && (
            <p className="text-zinc-500 text-sm">No agents yet. Create one above.</p>
          )}
        </div>
      </main>
    </div>
  )
}
