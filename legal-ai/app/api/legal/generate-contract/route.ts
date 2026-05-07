import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { generateText } from "@/lib/openai"
import { rateLimit, rlKey } from "@/lib/ratelimit"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const { ok } = rateLimit(rlKey(user.id,"legal"), 5, 60_000)
  if (\!ok) return NextResponse.json({ error:"Rate limit: 5/min" }, { status:429 })

  const { contract_type, party_a, party_b, conditions } = await req.json()
  if (\!contract_type || \!party_a || \!party_b)
    return NextResponse.json({ error:"Missing fields" }, { status:400 })

  const typeLabels: Record<string,string> = { nda:"Non-Disclosure Agreement", employment:"Employment Contract", service_agreement:"Service Agreement" }
  const prompt = `Draft a professional ${typeLabels[contract_type] ?? contract_type}.
Party A: ${party_a}
Party B: ${party_b}
Additional conditions: ${conditions || "Standard terms"}
Produce a complete, legally structured document with all standard clauses.`

  const contract_text = await generateText({
    system:"You are an expert legal document drafter. Create professional, comprehensive contracts.",
    prompt
  })

  const svc = await createServiceClient()
  const { data } = await svc.from("legal_ai.contracts")
    .insert({ user_id:user.id, contract_type, party_a, party_b, conditions, contract_text })
    .select().single()

  return NextResponse.json({ contract: data })
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const svc = await createServiceClient()
  const { data } = await svc.from("legal_ai.contracts").select("*")
    .eq("user_id", user.id).order("created_at", { ascending:false })
  return NextResponse.json({ contracts: data ?? [] })
}
