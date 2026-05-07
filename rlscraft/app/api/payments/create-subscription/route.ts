import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { createInvoice } from "@/lib/payments/nowpayments"

const PRICES: Record<string, Record<string, number>> = {
  pro:        { legacy_migration:19, agent_orchestrator:19, legal_ai:29, devlog:9, rlscraft:9, marketplace:19 },
  enterprise: { legacy_migration:99, agent_orchestrator:99, legal_ai:149, devlog:49, rlscraft:49, marketplace:99 }
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })

  const { service, plan } = await req.json()
  if (\!service || \!plan || \!PRICES[plan]?.[service])
    return NextResponse.json({ error:"Invalid plan/service" }, { status:400 })

  const amount = PRICES[plan][service]
  const site   = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  const svc    = await createServiceClient()

  const { data: tx } = await svc.from("public.transactions")
    .insert({ user_id:user.id, service, plan, amount_usd:amount, payment_status:"pending" })
    .select().single()

  const invoice = await createInvoice({
    orderId:         tx\!.id,
    amountUsd:       amount,
    description:     `${service} ${plan} plan`,
    successUrl:      `${site}/dashboard?upgraded=${service}`,
    cancelUrl:       `${site}/dashboard/${service.replace("_","-")}`,
    ipnCallbackUrl:  `${site}/api/payments/nowpayments-webhook`
  })

  await svc.from("public.transactions").update({ invoice_id:invoice.invoiceId }).eq("id", tx\!.id)
  return NextResponse.json({ payment_url: invoice.paymentUrl, invoice_id: invoice.invoiceId })
}
