import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const svc = await createServiceClient()
  const { data } = await svc.from("marketplace.orders")
    .select("*, marketplace.listings(title,type,seller_id)")
    .eq("buyer_id", user.id).order("created_at",{ascending:false})
  return NextResponse.json({ orders: data ?? [] })
}
