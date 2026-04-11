import { createHmac, timingSafeEqual } from 'crypto'

const BASE = 'https://api.lemonsqueezy.com/v1'

// Same packages as NOWPayments — same IDs so BuyCredits works with both
export const CREDIT_PACKAGES = [
  { id: 'starter',  credits: 10,   price: 3.99,  label: 'Starter' },
  { id: 'pro',      credits: 50,   price: 14.99, label: 'Pro' },
  { id: 'business', credits: 200,  price: 49.99, label: 'Business' },
  { id: 'agency',   credits: 1000, price: 199.99, label: 'Agency' },
]

function getVariantId(packageId: string): string {
  const map: Record<string, string | undefined> = {
    starter:  process.env.LS_VARIANT_STARTER,
    pro:      process.env.LS_VARIANT_PRO,
    business: process.env.LS_VARIANT_BUSINESS,
    agency:   process.env.LS_VARIANT_AGENCY,
  }
  return map[packageId] ?? ''
}

/**
 * Creates a hosted checkout URL for the given package.
 * orderId and userId are passed as custom_data so the webhook
 * can credit the correct user.
 */
export async function createCheckout(
  packageId: string,
  orderId: string,
  userId: string
): Promise<string> {
  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) throw new Error('Invalid package')

  const variantId = getVariantId(packageId)
  if (!variantId) throw new Error('LemonSqueezy variant ID not configured for package: ' + packageId)

  const res = await fetch(`${BASE}/checkouts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.LEMONSQUEEZY_API_KEY}`,
      'Content-Type': 'application/vnd.api+json',
      Accept: 'application/vnd.api+json',
    },
    body: JSON.stringify({
      data: {
        type: 'checkouts',
        attributes: {
          product_options: {
            redirect_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?payment=success`,
          },
          checkout_options: {
            button_color: '#7c3aed',
          },
          checkout_data: {
            // Returned as-is in meta.custom_data of every webhook for this order
            custom: { order_id: orderId, user_id: userId },
          },
          expires_at: null,
        },
        relationships: {
          store: {
            data: { type: 'stores', id: process.env.LEMONSQUEEZY_STORE_ID },
          },
          variant: {
            data: { type: 'variants', id: variantId },
          },
        },
      },
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`LemonSqueezy checkout error: ${body}`)
  }

  const json = await res.json()
  return json.data.attributes.url as string
}

/**
 * Verifies the X-Signature header sent by LemonSqueezy webhooks.
 * Uses timing-safe comparison to prevent timing attacks.
 */
export function verifyLsSignature(payload: string, sig: string): boolean {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET ?? ''
  if (!secret || !sig) return false
  try {
    const digest = createHmac('sha256', secret).update(payload).digest('hex')
    return timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(sig, 'hex'))
  } catch {
    return false
  }
}
