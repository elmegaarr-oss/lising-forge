const BASE = 'https://api.nowpayments.io/v1'
const KEY = process.env.NOWPAYMENTS_API_KEY!

export const CREDIT_PACKAGES = [
  { id: 'starter',  credits: 10,   price: 3.99,  label: 'Starter' },
  { id: 'pro',      credits: 50,   price: 14.99, label: 'Pro' },
  { id: 'business', credits: 200,  price: 49.99, label: 'Business' },
  { id: 'agency',   credits: 1000, price: 199.99, label: 'Agency' }
]

export async function createPayment(packageId: string, userId: string, orderId: string) {
  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) throw new Error('Invalid package')

  const res = await fetch(`${BASE}/payment`, {
    method: 'POST',
    headers: { 'x-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      price_amount: pkg.price,
      price_currency: 'usd',
      pay_currency: 'usdttrc20',
      order_id: orderId,
      order_description: `ListingForge ${pkg.label} — ${pkg.credits} credits`,
      ipn_callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/payments/webhook`,
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?payment=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?payment=cancelled`
    })
  })

  if (!res.ok) throw new Error('NOWPayments error')
  return res.json()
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
