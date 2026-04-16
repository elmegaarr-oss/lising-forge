import { createHash } from 'crypto'

const BASE = 'https://api.cryptomus.com/v1'

export const CREDIT_PACKAGES = [
  { id: 'starter',  credits: 10,   price: 3.99,  label: 'Starter'  },
  { id: 'pro',      credits: 50,   price: 14.99, label: 'Pro'       },
  { id: 'business', credits: 200,  price: 49.99, label: 'Business'  },
  { id: 'agency',   credits: 1000, price: 199.99, label: 'Agency'   },
]

function makeSign(body: object): string {
  const apiKey = process.env.CRYPTOMUS_PAYMENT_API_KEY ?? ''
  const json   = JSON.stringify(body)
  const b64    = Buffer.from(json).toString('base64')
  return createHash('md5').update(b64 + apiKey).digest('hex')
}

async function request(path: string, body: object) {
  const merchant = process.env.CRYPTOMUS_MERCHANT_ID ?? ''
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {
      merchant,
      sign: makeSign(body),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const msg = await res.text().catch(() => '')
    throw new Error(`Cryptomus ${path} -> ${res.status}: ${msg}`)
  }
  return res.json()
}

/** Create a hosted checkout. Returns the payment page URL and Cryptomus UUID. */
export async function createPayment(
  packageId: string,
  orderId: string,
): Promise<{ url: string; uuid: string }> {
  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) throw new Error('Invalid package')

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''

  const body = {
    amount:               String(pkg.price),
    currency:             'USD',
    order_id:             orderId,
    url_callback:         `${siteUrl}/api/payments/webhook`,
    url_success:          `${siteUrl}/dashboard?payment=success`,
    url_return:           `${siteUrl}/dashboard`,
    is_payment_multiple:  false,
    lifetime:             7200, // 2 hours
  }

  const json = await request('/payment', body)

  if (json.state !== 0) {
    throw new Error(`Cryptomus: ${JSON.stringify(json)}`)
  }

  return {
    url:  json.result.url  as string,
    uuid: json.result.uuid as string,
  }
}

/** Get live payment status from Cryptomus. */
export async function getPaymentStatus(uuid: string) {
  const body = { uuid }
  const json = await request('/payment/info', body)
  return json.result as { status: string; order_id: string }
}

/**
 * Verify Cryptomus webhook signature.
 * The body is the parsed JSON — Cryptomus includes a `sign` field.
 * We remove it, re-stringify (key order preserved), base64, append API key, md5.
 */
export function verifyWebhookSignature(body: Record<string, any>): boolean {
  const apiKey = process.env.CRYPTOMUS_PAYMENT_API_KEY ?? ''
  if (!apiKey) return false

  const { sign: receivedSign, ...rest } = body
  if (!receivedSign) return false

  try {
    const json    = JSON.stringify(rest)
    const b64     = Buffer.from(json).toString('base64')
    const expected = createHash('md5').update(b64 + apiKey).digest('hex')
    return expected === receivedSign
  } catch {
    return false
  }
}

// Terminal success statuses
export const PAID_STATUSES = new Set(['paid', 'paid_over'])
// Terminal failure statuses
export const FAIL_STATUSES  = new Set(['fail', 'wrong_amount', 'cancel', 'system_fail'])
