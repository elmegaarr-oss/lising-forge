import { createClient, createAdminClient } from '@/lib/supabase/server'
import { createPayment, CREDIT_PACKAGES } from '@/lib/oxapay'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!checkRateLimit(`oxapay_create:${user.id}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a moment.' }, { status: 429 })
  }

  if (!process.env.OXAPAY_MERCHANT_API_KEY) {
    console.error('[payments] OXAPAY_MERCHANT_API_KEY is not set')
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
    provider:   'oxapay',
  })

  try {
    const payment = await createPayment(packageId, orderId)

    await admin.from('payments')
      .update({ oxapay_track_id: payment.trackId })
      .eq('id', orderId)

    console.log('[payments] oxapay created', { order_id: orderId, track_id: payment.trackId })

    return NextResponse.json({ checkout_url: payment.payLink })
  } catch (e: any) {
    await admin.from('payments').delete().eq('id', orderId)
    console.error('[payments] Oxapay create failed:', e.message)
    return NextResponse.json({ error: 'Failed to create payment. Please try again.' }, { status: 500 })
  }
}
