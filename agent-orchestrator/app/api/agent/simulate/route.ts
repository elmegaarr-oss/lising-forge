import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { generateText } from "@/lib/openai"
import { rateLimit, rlKey } from "@/lib/ratelimit"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const { ok } = rateLimit(rlKey(user.id,"agent-sim"), 10, 60_000)
  if (\!ok) return NextResponse.json({ error:"Rate limit" }, { status:429 })

  const { agent_id, action, input } = await req.json()
  if (\!agent_id || \!action) return NextResponse.json({ error:"Missing fields" }, { status:400 })

  const svc = await createServiceClient()
  const { data: agent } = await svc.from("agent_orchestrator.agents")
    .select("*").eq("id", agent_id).eq("user_id", user.id).single()
  if (\!agent) return NextResponse.json({ error:"Agent not found" }, { status:404 })

  const start = Date.now()
  const prompt = `You are agent "${agent.name}". Permissions: ${JSON.stringify(agent.permissions)}.
Simulate executing action: "${action}" with input: ${JSON.stringify(input ?? {})}.
Return JSON: { "result": "...", "actions_taken": [...], "cost_estimate": 0.01 }`

  let output: Record<string, unknown> = {}
  try {
    const raw = await generateText({ prompt, json:true })
    output = JSON.parse(raw)
  } catch { output = { result:"Simulation complete", actions_taken:[action], cost_estimate:0.01 } }

  const duration = Date.now() - start
  await svc.from("agent_orchestrator.agent_executions").insert({
    agent_id, user_id:user.id, action, input: input ?? {}, output, duration_ms:duration
  })

  return NextResponse.json({ output, duration_ms: duration })
}
