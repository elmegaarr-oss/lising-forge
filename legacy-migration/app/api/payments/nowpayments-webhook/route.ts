import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase/server"
import { verifyIpnSignature, isPaid } from "@/lib/payments/nowpayments"
import { sendMessage } from "@/lib/telegram"

export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const sig     = req.headers.get("x-nowpayments-sig") ?? ""

  if (\!verifyIpnSignature(rawBody, sig)) {
    return NextResponse.json({ error:"Invalid signature" }, { status:400 })
  }

  const payload = JSON.parse(rawBody)
  const { order_id, payment_status, price_amount } = payload
  if (\!order_id) return NextResponse.json({ ok:true })

  const svc = await createServiceClient()
  const paid = isPaid(payment_status)

  // Marketplace order?
  const { data: order } = await svc.from("marketplace.orders")
    .select("id,status,listing_id").eq("id", order_id).maybeSingle()
  if (order) {
    if (paid && order.status === "awaiting_payment") {
      await svc.from("marketplace.orders").update({ status:"pending" }).eq("id", order_id)
      // For prompts: mark completed immediately will happen on frontend after redirect
    }
    await sendMessage(`💳 Marketplace payment ${payment_status} — Order ${order_id} $${price_amount}`)
    return NextResponse.json({ ok:true })
  }

  // Subscription transaction?
  const { data: tx } = await svc.from("public.transactions")
    .select("*").eq("invoice_id", String(payload.invoice_id ?? order_id)).maybeSingle()
  if (tx && paid) {
    await svc.from("public.transactions").update({ payment_status:"paid", paid_at:new Date().toISOString() }).eq("id", tx.id)
    await svc.from("public.subscriptions").upsert(
      { user_id:tx.user_id, service:tx.service, plan:tx.plan, status:"active", updated_at:new Date().toISOString() },
      { onConflict:"user_id,service" }
    )
    await sendMessage(`✅ Subscription paid — ${tx.service} ${tx.plan} — $${price_amount}`)
  }

  return NextResponse.json({ ok:true })
}
