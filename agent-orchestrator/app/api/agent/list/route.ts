import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const svc = await createServiceClient()
  const { data: agents } = await svc.from("agent_orchestrator.agents")
    .select("*, agent_orchestrator.agent_executions(count)")
    .eq("user_id", user.id).order("created_at", { ascending:false })
  return NextResponse.json({ agents: agents ?? [] })
}
