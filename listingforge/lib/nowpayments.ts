const BASE = 'https://api.nowpayments.io/v1'
const KEY  = process.env.NOWPAYMENTS_API_KEY ?? ''

export const CREDIT_PACKAGES = [
  { id: 'starter',  credits: 10,   price: 3.99,  label: 'Starter' },
  { id: 'pro',      credits: 50,   price: 14.99, label: 'Pro' },
  { id: 'business', credits: 200,  price: 49.99, label: 'Business' },
  { id: 'agency',   credits: 1000, price: 199.99, label: 'Agency' },
]

async function nowpaymentsRequest(path: string, method = 'GET', body?: object) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'x-api-key': KEY, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  if (!res.ok) {
    let msg = ''
    try { msg = JSON.stringify(await res.json()) } catch {}
    throw new Error(`NOWPayments ${method} ${path} → ${res.status}: ${msg}`)
  }
  return res.json()
}

/**
 * Create a direct crypto payment.
 * Returns pay_address, pay_amount (in USDT), payment_id, expiration_estimate_date.
 * User sends exact pay_amount to pay_address on TRC-20 network.
 */
export async function createDirectPayment(packageId: string, userId: string, orderId: string) {
  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) throw new Error('Invalid package')

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''

  return nowpaymentsRequest('/payment', 'POST', {
    price_amount:       pkg.price,
    price_currency:     'usd',
    pay_currency:       'usdttrc20',
    order_id:           orderId,
    order_description:  `ListingForge ${pkg.label} — ${pkg.credits} credits`,
    ipn_callback_url:   `${siteUrl}/api/payments/webhook`,
    success_url:        `${siteUrl}/dashboard?payment=success`,
    cancel_url:         `${siteUrl}/dashboard?payment=cancelled`,
  })
}

/**
 * Get live payment status from NowPayments API.
 * payment_status: 'waiting' | 'confirming' | 'confirmed' | 'sending' | 'finished' | 'failed' | 'expired'
 */
export async function getPaymentStatus(nowpaymentsId: string) {
  return nowpaymentsRequest(`/payment/${nowpaymentsId}`)
}

export function verifyIpnSignature(payload: string, sig: string): boolean {
  const { createHmac, timingSafeEqual } = require('crypto')
  const secret = process.env.NOWPAYMENTS_IPN_SECRET ?? ''
  if (!secret || !sig) return false
  try {
    const digest = createHmac('sha512', secret).update(payload).digest('hex')
    return timingSafeEqual(Buffer.from(digest), Buffer.from(sig))
  } catch {
    return false
  }
}
