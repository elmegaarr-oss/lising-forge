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

// One-time credit packs
export const CREDIT_PACKS: CreditPackage[] = [
  { id: 'pack_5',   credits: 25,   price: 5,    label: 'Micro',    type: 'pack', description: '25 listings',                   perCredit: '$0.20' },
  { id: 'pack_10',  credits: 55,   price: 10,   label: 'Starter',  type: 'pack', description: '55 listings',                   perCredit: '$0.18' },
  { id: 'pack_15',  credits: 85,   price: 15,   label: 'Basic',    type: 'pack', description: '85 listings',    badge: 'Popular', perCredit: '$0.18' },
  { id: 'pack_25',  credits: 150,  price: 25,   label: 'Growth',   type: 'pack', description: '150 listings',                  perCredit: '$0.17' },
  { id: 'pack_50',  credits: 320,  price: 50,   label: 'Pro',      type: 'pack', description: '320 listings',  badge: 'Best value', perCredit: '$0.16' },
  { id: 'pack_100', credits: 700,  price: 100,  label: 'Business', type: 'pack', description: '700 listings',                  perCredit: '$0.14' },
  { id: 'pack_200', credits: 1600, price: 200,  label: 'Agency',   type: 'pack', description: '1600 listings',                 perCredit: '$0.13' },
]

// Monthly credit plans
// Image generation = 2 credits, text listing = 1 credit
export const MONTHLY_PLANS: CreditPackage[] = [
  { id: 'plan_basic',  credits: 85,  price: 15, label: 'Basic',  type: 'plan', description: '85 credits/mo · $0.18/ea' },
  { id: 'plan_growth', credits: 320, price: 50, label: 'Growth', type: 'plan', description: '320 credits/mo · $0.16/ea', badge: 'Best value' },
  { id: 'plan_agency', credits: 800, price: 100, label: 'Agency', type: 'plan', description: '800 credits/mo · $0.13/ea' },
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
