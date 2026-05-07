import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { generateText } from "@/lib/openai"
import { rateLimit, rlKey } from "@/lib/ratelimit"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })

  const { ok } = rateLimit(rlKey(user.id,"legacy"), 5, 60_000)
  if (\!ok) return NextResponse.json({ error:"Rate limit: 5/min" }, { status:429 })

  const { source_code, source_lang, target_lang, title } = await req.json()
  if (\!source_code || \!source_lang || \!target_lang)
    return NextResponse.json({ error:"Missing fields" }, { status:400 })

  const svc = await createServiceClient()
  const { data: project } = await svc
    .from("legacy_migration.projects")
    .insert({ user_id:user.id, title:title||"Untitled", source_code, source_lang, target_lang, status:"processing" })
    .select().single()

  try {
    const prompt = `Migrate the following ${source_lang} code to ${target_lang}.
Return JSON with keys: migrated_code (string), explanation (string).

SOURCE CODE:
\`\`\`${source_lang}
${source_code}
\`\`\``

    const raw = await generateText({ system:"You are an expert code migration assistant.", prompt, json:true })
    const result = JSON.parse(raw)

    await svc.from("legacy_migration.projects").update({
      migrated_code: result.migrated_code,
      explanation:   result.explanation,
      status:        "done"
    }).eq("id", project\!.id)

    await svc.from("legacy_migration.migration_history").insert({
      project_id: project\!.id, action:"migrate", detail:`${source_lang} → ${target_lang}`
    })

    return NextResponse.json({ project_id: project\!.id, migrated_code: result.migrated_code, explanation: result.explanation })
  } catch(e:any) {
    await svc.from("legacy_migration.projects").update({ status:"error" }).eq("id", project\!.id)
    return NextResponse.json({ error: e.message }, { status:500 })
  }
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const svc = await createServiceClient()
  const { data } = await svc.from("legacy_migration.projects").select("*")
    .eq("user_id", user.id).order("created_at", { ascending:false })
  return NextResponse.json({ projects: data ?? [] })
}
