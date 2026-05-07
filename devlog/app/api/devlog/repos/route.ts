import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const svc = await createServiceClient()
  const { data } = await svc.from("devlog.repositories").select("*, devlog.subscribers(count)")
    .eq("user_id", user.id)
  return NextResponse.json({ repos: data ?? [] })
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const { github_url, slug, name } = await req.json()
  if (\!github_url || \!slug) return NextResponse.json({ error:"Missing fields" }, { status:400 })
  const svc = await createServiceClient()
  const { data, error } = await svc.from("devlog.repositories")
    .insert({ user_id:user.id, github_url, slug, name: name || slug }).select().single()
  if (error) return NextResponse.json({ error:error.message }, { status:500 })
  return NextResponse.json({ repo: data }, { status:201 })
}
