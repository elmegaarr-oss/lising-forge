import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { generateText } from "@/lib/openai"
import { rateLimit, rlKey } from "@/lib/ratelimit"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const { ok } = rateLimit(rlKey(user.id,"rls"), 10, 60_000)
  if (\!ok) return NextResponse.json({ error:"Rate limit: 10/min" }, { status:429 })

  const { description, schema_json, schema_name } = await req.json()
  if (\!description || \!schema_json) return NextResponse.json({ error:"Missing fields" }, { status:400 })

  let schemaText: string
  try { schemaText = typeof schema_json === "string" ? schema_json : JSON.stringify(schema_json, null, 2) }
  catch { return NextResponse.json({ error:"Invalid schema JSON" }, { status:400 }) }

  const sql_output = await generateText({
    system:`You are a PostgreSQL Row Level Security expert. Generate complete, correct RLS policies.
Always include: ALTER TABLE ... ENABLE ROW LEVEL SECURITY; before policies.
Use auth.uid() for user comparisons. Return only valid SQL, no explanations.`,
    prompt:`Generate RLS policies for the following tables:

SCHEMA (JSON):
${schemaText}

REQUIREMENTS:
${description}

Generate complete SQL with CREATE POLICY statements for all necessary operations (SELECT, INSERT, UPDATE, DELETE).
Include comments explaining each policy.`
  })

  const svc = await createServiceClient()
  let schemaId: string | undefined
  if (schema_name) {
    const { data: schema } = await svc.from("rlscraft.schemas")
      .insert({ user_id:user.id, name:schema_name, schema_json, description })
      .select().single()
    schemaId = schema?.id
  }

  if (schemaId) {
    await svc.from("rlscraft.generated_policies").insert({ schema_id:schemaId, user_id:user.id, sql_output })
  }

  return NextResponse.json({ sql_output, schema_id: schemaId })
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const svc = await createServiceClient()
  const { data } = await svc.from("rlscraft.generated_policies").select("*, rlscraft.schemas(name)")
    .eq("user_id", user.id).order("created_at", { ascending:false }).limit(20)
  return NextResponse.json({ policies: data ?? [] })
}
