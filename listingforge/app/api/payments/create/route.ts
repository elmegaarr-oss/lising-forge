import { createClient, createAdminClient } from '@/lib/supabase/server'
import { createPayment, CREDIT_PACKAGES } from '@/lib/cryptomus'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!checkRateLimit(`cm_create:${user.id}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a moment.' }, { status: 429 })
  }

  if (!process.env.CRYPTOMUS_MERCHANT_ID || !process.env.CRYPTOMUS_PAYMENT_API_KEY) {
    console.error('[payments] Cryptomus env vars not set')
    return NextResponse.json({ error: 'Payment provider not configured.' }, { status: 503 })
  }

  let body: any
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { packageId } = body
  if (typeof packageId !== 'string') {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) return NextResponse.json({ error: 'Invalid package' }, { status: 400 })

  const orderId = randomUUID()
  const admin   = createAdminClient()

  await admin.from('payments').insert({
    id:         orderId,
    user_id:    user.id,
    credits:    pkg.credits,
    amount_usd: pkg.price,
    package_id: packageId,
    status:     'pending',
    provider:   'cryptomus',
  })

  try {
    const payment = await createPayment(packageId, orderId)

    await admin.from('payments')
      .update({ cryptomus_uuid: payment.uuid })
      .eq('id', orderId)

    console.log('[payments] created', { order_id: orderId, uuid: payment.uuid, url: payment.url })

    return NextResponse.json({ checkout_url: payment.url })
  } catch (e: any) {
    await admin.from('payments').delete().eq('id', orderId)
    console.error('[payments] Cryptomus create failed:', e.message)
    return NextResponse.json({ error: 'Failed to create payment. Please try again.' }, { status: 500 })
  }
}
