import { createClient, createAdminClient } from '@/lib/supabase/server'
import { createDirectPayment, CREDIT_PACKAGES } from '@/lib/nowpayments'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!checkRateLimit(`np_create:${user.id}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait before trying again.' }, { status: 429 })
  }

  if (!process.env.NOWPAYMENTS_API_KEY) {
    console.error('[payments] NOWPAYMENTS_API_KEY is not set')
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

  // Save pending payment to DB first
  await admin.from('payments').insert({
    id:         orderId,
    user_id:    user.id,
    credits:    pkg.credits,
    amount_usd: pkg.price,
    package_id: packageId,
    status:     'pending',
  })

  try {
    const payment = await createDirectPayment(packageId, user.id, orderId)

    console.log('[payments] created', {
      order_id:       orderId,
      nowpayments_id: payment.payment_id,
      pay_address:    payment.pay_address,
      pay_amount:     payment.pay_amount,
      expires:        payment.expiration_estimate_date,
    })

    // Store NowPayments data on the pending payment row
    await admin.from('payments').update({
      nowpayments_id: String(payment.payment_id),
      pay_address:    payment.pay_address,
      pay_amount:     payment.pay_amount,
      pay_currency:   payment.pay_currency ?? 'usdttrc20',
      expires_at:     payment.expiration_estimate_date ?? null,
    }).eq('id', orderId)

    return NextResponse.json({
      order_id:    orderId,
      payment_id:  payment.payment_id,
      pay_address: payment.pay_address,
      pay_amount:  payment.pay_amount,
      pay_currency: payment.pay_currency ?? 'usdttrc20',
      expires_at:  payment.expiration_estimate_date ?? null,
      credits:     pkg.credits,
      price_usd:   pkg.price,
      label:       pkg.label,
    })
  } catch (e: any) {
    await admin.from('payments').delete().eq('id', orderId)
    console.error('[payments] create failed:', e.message)
    return NextResponse.json({ error: 'Failed to create payment. Please try again.' }, { status: 500 })
  }
}
