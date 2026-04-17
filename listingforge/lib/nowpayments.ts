const BASE = 'https://api.nowpayments.io/v1'
const KEY  = process.env.NOWPAYMENTS_API_KEY ?? ''

export interface CreditPackage {
  id: string
  credits: number
  price: number
  label: string
  type: 'pack' | 'plan'
  badge?: string
  description?: string
}

// One-time credit packs
export const CREDIT_PACKS: CreditPackage[] = [
  { id: 'starter',  credits: 10,   price: 3.99,   label: 'Starter',  type: 'pack', description: '10 listings' },
  { id: 'pro',      credits: 50,   price: 14.99,  label: 'Pro',      type: 'pack', description: '50 listings', badge: 'Popular' },
  { id: 'business', credits: 200,  price: 49.99,  label: 'Business', type: 'pack', description: '200 listings' },
  { id: 'agency',   credits: 1000, price: 199.99, label: 'Agency',   type: 'pack', description: '1000 listings' },
]

// Monthly credit plans (manually renewed — crypto only)
export const MONTHLY_PLANS: CreditPackage[] = [
  { id: 'plan_basic',   credits: 60,   price: 14.99, label: 'Basic',   type: 'plan', description: '60 credits/mo · $0.25/ea' },
  { id: 'plan_growth',  credits: 200,  price: 39.99, label: 'Growth',  type: 'plan', description: '200 credits/mo · $0.20/ea', badge: 'Best value' },
  { id: 'plan_agency',  credits: 600,  price: 99.99, label: 'Agency',  type: 'plan', description: '600 credits/mo · $0.17/ea' },
]

// Combined for backward compat (payments routes use this)
export const CREDIT_PACKAGES: CreditPackage[] = [...CREDIT_PACKS, ...MONTHLY_PLANS]

async function nowpaymentsRequest(path: string, method = 'GET', body?: object) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'x-api-key': KEY, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  if (\!res.ok) {
    let msg = ''
    try { msg = JSON.stringify(await res.json()) } catch {}
    throw new Error(`NOWPayments ${method} ${path} → ${res.status}: ${msg}`)
  }
  return res.json()
}

export async function createDirectPayment(packageId: string, userId: string, orderId: string) {
  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (\!pkg) throw new Error('Invalid package')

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

export async function getPaymentStatus(nowpaymentsId: string) {
  return nowpaymentsRequest(`/payment/${nowpaymentsId}`)
}

export function verifyIpnSignature(payload: string, sig: string): boolean {
  const { createHmac, timingSafeEqual } = require('crypto')
  const secret = process.env.NOWPAYMENTS_IPN_SECRET ?? ''
  if (\!secret || \!sig) return false
  try {
    const digest = createHmac('sha512', secret).update(payload).digest('hex')
    return timingSafeEqual(Buffer.from(digest), Buffer.from(sig))
  } catch {
    return false
  }
}
