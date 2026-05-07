import { NextRequest, NextResponse } from "next/server"
import { createServerClient, createServiceClient } from "@/lib/supabase/server"

export async function GET(req: NextRequest) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const service = req.nextUrl.searchParams.get("service")
  if (\!service) return NextResponse.json({ error: "Missing service" }, { status: 400 })

  const admin = createServiceClient()
  const { data } = await admin
    .from("subscriptions")
    .select("plan, credits, updated_at")
    .eq("user_id", user.id)
    .eq("service", service)
    .single()
  return NextResponse.json(data ?? { plan: "free", credits: 0 })
}
