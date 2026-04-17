import { createHmac } from 'crypto'

const BASE = 'https://api.oxapay.com'

export const CREDIT_PACKAGES = [
  { id: 'starter',  credits: 10,   price: 3.99,  label: 'Starter'  },
  { id: 'pro',      credits: 50,   price: 14.99, label: 'Pro'       },
  { id: 'business', credits: 200,  price: 49.99, label: 'Business'  },
  { id: 'agency',   credits: 1000, price: 199.99, label: 'Agency'   },
]

/**
 * Create a hosted Oxapay payment page.
 * Returns payLink (checkout URL) and trackId (Oxapay payment ID).
 */
export async function createPayment(
  packageId: string,
  orderId: string,
): Promise<{ payLink: string; trackId: string }> {
  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) throw new Error('Invalid package')

  const apiKey  = process.env.OXAPAY_MERCHANT_API_KEY ?? ''
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''

  const body = {
    merchant:       apiKey,
    amount:         pkg.price,
    currency:       'USD',
    lifeTime:       60,            // minutes until expiry
    feePaidByPayer: 0,
    callbackUrl:    `${siteUrl}/api/payments/webhook`,
    returnUrl:      `${siteUrl}/dashboard?payment=success`,
    description:    `ListingForge ${pkg.label} — ${pkg.credits} credits`,
    orderId,
  }

  const res = await fetch(`${BASE}/merchants/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const msg = await res.text().catch(() => '')
    throw new Error(`Oxapay request failed: ${res.status} ${msg}`)
  }

  const json = await res.json()

  // result 100 = success
  if (json.result !== 100) {
    throw new Error(`Oxapay error: ${JSON.stringify(json)}`)
  }

  return {
    payLink: json.payLink as string,
    trackId: String(json.trackId),
  }
}

/**
 * Verify the HMAC-SHA512 signature Oxapay sends on every webhook call.
 * The signature is in the 'HMAC' request header.
 * Computed as HMAC-SHA512(rawBody, MERCHANT_API_KEY).
 */
export function verifyWebhookSignature(rawBody: string, hmacHeader: string): boolean {
  const apiKey = process.env.OXAPAY_MERCHANT_API_KEY ?? ''
  if (!apiKey || !hmacHeader) return false
  try {
    const expected = createHmac('sha512', apiKey).update(rawBody).digest('hex')
    return expected === hmacHeader
  } catch {
    return false
  }
}

// Oxapay terminal success statuses
export const PAID_STATUSES = new Set(['Paid', 'Confirming'])
// Terminal failure statuses
export const FAIL_STATUSES  = new Set(['Expired', 'Failed', 'Refunded'])
