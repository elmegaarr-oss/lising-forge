import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(req: NextRequest) {
  const svc = await createServiceClient()
  const type = req.nextUrl.searchParams.get("type")
  const q    = req.nextUrl.searchParams.get("q") ?? ""
  let query = svc.from("marketplace.listings")
    .select("id,seller_id,type,title,description,demo_input,price,currency,preview_enabled,created_at")
    .eq("status","active").order("created_at",{ascending:false})
  if (type) query = query.eq("type", type)
  if (q)    query = query.ilike("title", `%${q}%`)
  const { data } = await query
  return NextResponse.json({ listings: data ?? [] })
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const body = await req.json()
  const { type,title,description,price,currency,demo_input,agent_api_endpoint,prompt_text,preview_enabled } = body
  if (\!type||\!title||\!description||\!price) return NextResponse.json({ error:"Missing fields" }, { status:400 })
  const svc = await createServiceClient()
  const { data, error } = await svc.from("marketplace.listings")
    .insert({ seller_id:user.id, type, title, description, price, currency:currency||"USD",
      demo_input, agent_api_endpoint, prompt_text, preview_enabled:preview_enabled\!==false })
    .select().single()
  if (error) return NextResponse.json({ error:error.message }, { status:500 })
  return NextResponse.json({ listing: data }, { status:201 })
}
