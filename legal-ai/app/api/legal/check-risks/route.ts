import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { generateText } from "@/lib/openai"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })

  const { contract_id } = await req.json()
  const svc = await createServiceClient()
  const { data: contract } = await svc.from("legal_ai.contracts")
    .select("*").eq("id", contract_id).eq("user_id", user.id).single()
  if (\!contract) return NextResponse.json({ error:"Not found" }, { status:404 })

  const prompt = `Analyze the following contract for legal risks, ambiguities, and missing clauses.
List risks in order of severity. Be concise and practical.

CONTRACT:
${contract.contract_text}`

  const risks = await generateText({
    system:"You are a senior legal risk analyst.",
    prompt
  })

  await svc.from("legal_ai.contracts").update({ risks }).eq("id", contract_id)
  return NextResponse.json({ risks })
}
