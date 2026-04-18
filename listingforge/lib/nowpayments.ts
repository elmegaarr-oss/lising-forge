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
  perCredit?: string
}

// One-time credit packs — improved pricing (more credits, same price)
export const CREDIT_PACKS: CreditPackage[] = [
  { id: 'starter',  credits: 15,   price: 3.99,   label: 'Starter',  type: 'pack', description: '15 listings',                perCredit: '$0.27' },
  { id: 'pro',      credits: 60,   price: 14.99,  label: 'Pro',      type: 'pack', description: '60 listings',  badge: 'Popular', perCredit: '$0.25' },
  { id: 'business', credits: 250,  price: 49.99,  label: 'Business', type: 'pack', description: '250 listings',               perCredit: '$0.20' },
  { id: 'agency',   credits: 1200, price: 199.99, label: 'Agency',   type: 'pack', description: '1200 listings',              perCredit: '$0.17' },
]

// Monthly credit plans
// Image generation = 2 credits, text listing = 1 credit
export const MONTHLY_PLANS: CreditPackage[] = [
  { id: 'plan_basic',  credits: 75,  price: 14.99, label: 'Basic',  type: 'plan', description: '75 credits/mo · $0.20/ea' },
  { id: 'plan_growth', credits: 250, price: 39.99, label: 'Growth', type: 'plan', description: '250 credits/mo · $0.16/ea', badge: 'Best value' },
  { id: 'plan_agency', credits: 750, price: 99.99, label: 'Agency', type: 'plan', description: '750 credits/mo · $0.13/ea' },
]

// Combined for payment routes
export const CREDIT_PACKAGES: CreditPackage[] = [...CREDIT_PACKS, ...MONTHLY_PLANS]

async function nowpaymentsRequest(path: string, method = 'GET', body?: object) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'x-api-key': KEY, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  if (!res.ok) {
    let msg = ''
    try { msg = JSON.stringify(await res.json()) } catch {}
    throw new Error(`NOWPayments ${method} ${path} -> ${res.status}: ${msg}`)
  }
  return res.json()
}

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
