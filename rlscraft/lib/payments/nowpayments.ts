import crypto from "crypto"

const BASE = process.env.NOWPAYMENTS_SANDBOX === "true"
  ? "https://api-sandbox.nowpayments.io/v1"
  : "https://api.nowpayments.io/v1"

const KEY = process.env.NOWPAYMENTS_API_KEY\!

export async function createInvoice(opts: {
  priceAmount: number
  priceCurrency: string
  orderId: string
  orderDescription: string
  successUrl?: string
  cancelUrl?: string
}) {
  const res = await fetch(`${BASE}/invoice`, {
    method:  "POST",
    headers: { "x-api-key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      price_amount:      opts.priceAmount,
      price_currency:    opts.priceCurrency,
      order_id:          opts.orderId,
      order_description: opts.orderDescription,
      success_url:       opts.successUrl ?? process.env.NOWPAYMENTS_SUCCESS_URL,
      cancel_url:        opts.cancelUrl,
      ipn_callback_url:  `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/nowpayments-webhook`,
    }),
  })
  if (\!res.ok) throw new Error(`NOWPayments error: ${await res.text()}`)
  return res.json() as Promise<{ id: string; invoice_url: string }>
}

export function verifyIpnSignature(rawBody: string, receivedSig: string): boolean {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET\!
  const sorted = JSON.stringify(
    Object.fromEntries(Object.entries(JSON.parse(rawBody)).sort())
  )
  const expected = crypto.createHmac("sha512", secret).update(sorted).digest("hex")
  return expected === receivedSig
}

export function isPaid(status: string) {
  return ["finished", "confirmed", "sending", "partially_paid"].includes(status)
}
