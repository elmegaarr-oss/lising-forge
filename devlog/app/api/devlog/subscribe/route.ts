import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase/server"

export async function POST(req: NextRequest) {
  const { email, slug } = await req.json()
  if (\!email || \!slug) return NextResponse.json({ error:"Missing fields" }, { status:400 })
  const svc = await createServiceClient()
  const { data: repo } = await svc.from("devlog.repositories").select("id").eq("slug", slug).single()
  if (\!repo) return NextResponse.json({ error:"Repo not found" }, { status:404 })
  await svc.from("devlog.subscribers").upsert({ repo_id:repo.id, email }, { onConflict:"repo_id,email" })
  return NextResponse.json({ ok:true })
}
