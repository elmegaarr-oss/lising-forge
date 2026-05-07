import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { sendMessage } from "@/lib/telegram"

export async function POST(req: NextRequest, { params }: { params: { orderId: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const svc = await createServiceClient()
  const { data: order } = await svc.from("marketplace.orders")
    .select("*").eq("id", params.orderId).eq("buyer_id", user.id).single()
  if (\!order) return NextResponse.json({ error:"Not found" }, { status:404 })
  if (order.status \!== "pending") return NextResponse.json({ error:"Invalid status" }, { status:400 })

  await svc.from("marketplace.orders").update({
    status:"completed", buyer_confirmed_at:new Date().toISOString(), seller_paid_at:new Date().toISOString()
  }).eq("id", params.orderId)

  await sendMessage(`✅ Order ${params.orderId} confirmed. Seller paid.`)
  return NextResponse.json({ ok:true })
}
