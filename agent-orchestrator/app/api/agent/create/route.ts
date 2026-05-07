import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const { name, description, permissions } = await req.json()
  if (\!name) return NextResponse.json({ error:"Name required" }, { status:400 })
  const svc = await createServiceClient()
  const { data, error } = await svc.from("agent_orchestrator.agents")
    .insert({ user_id:user.id, name, description, permissions: permissions ?? { max_spend_per_month:10, allowed_actions:["read","write"] } })
    .select().single()
  if (error) return NextResponse.json({ error:error.message }, { status:500 })
  return NextResponse.json({ agent: data }, { status:201 })
}
