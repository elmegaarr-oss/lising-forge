import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { Resend } from "resend"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })

  const { changelog_id } = await req.json()
  const svc = await createServiceClient()

  const { data: cl } = await svc.from("devlog.changelogs")
    .select("*, devlog.repositories(*)").eq("id", changelog_id).eq("user_id", user.id).single()
  if (\!cl) return NextResponse.json({ error:"Not found" }, { status:404 })

  await svc.from("devlog.changelogs").update({ is_published:true, published_at:new Date().toISOString() })
    .eq("id", changelog_id)

  // Email subscribers
  const { data: subs } = await svc.from("devlog.subscribers").select("email").eq("repo_id", cl.repo_id)
  if (subs && subs.length > 0 && process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const repo: any = cl.devlog?.repositories ?? cl["devlog.repositories"]
    for (const sub of subs) {
      await resend.emails.send({
        from: "devlog@saashub.dev",
        to: sub.email,
        subject: `New changelog: ${cl.version}`,
        html: `<h2>Changelog ${cl.version}</h2><pre>${cl.content}</pre>`
      }).catch(()=>{})
    }
  }

  return NextResponse.json({ ok:true, notified: subs?.length ?? 0 })
}
