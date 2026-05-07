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
  if (\!["pending","awaiting_payment"].includes(order.status)) return NextResponse.json({ error:"Cannot refund" }, { status:400 })

  await svc.from("marketplace.orders").update({ status:"refunded" }).eq("id", params.orderId)
  await sendMessage(`↩️ Order ${params.orderId} refunded by buyer.`)
  return NextResponse.json({ ok:true })
}
