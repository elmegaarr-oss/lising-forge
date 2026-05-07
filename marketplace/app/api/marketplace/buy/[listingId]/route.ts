import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { createInvoice } from "@/lib/payments/nowpayments"

export async function POST(req: NextRequest, { params }: { params: { listingId: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })

  const svc = await createServiceClient()
  const { data: listing } = await svc.from("marketplace.listings")
    .select("*").eq("id", params.listingId).eq("status","active").single()
  if (\!listing) return NextResponse.json({ error:"Not found" }, { status:404 })
  if (listing.seller_id === user.id) return NextResponse.json({ error:"Cannot buy own listing" }, { status:400 })

  const { data: order } = await svc.from("marketplace.orders")
    .insert({ listing_id:listing.id, buyer_id:user.id, amount:listing.price, status:"awaiting_payment" })
    .select().single()

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  const invoice = await createInvoice({
    orderId: order\!.id,
    amountUsd: listing.price,
    description: `Purchase: ${listing.title}`,
    successUrl: `${site}/marketplace/order/${order\!.id}`,
    cancelUrl:  `${site}/marketplace`,
    ipnCallbackUrl: `${site}/api/payments/nowpayments-webhook`
  })

  await svc.from("marketplace.orders").update({ payment_invoice_id: invoice.invoiceId }).eq("id", order\!.id)

  return NextResponse.json({ order_id: order\!.id, payment_url: invoice.paymentUrl })
}
