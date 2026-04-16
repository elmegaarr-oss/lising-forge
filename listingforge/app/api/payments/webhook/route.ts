import { createAdminClient } from '@/lib/supabase/server'
import { verifyWebhookSignature, PAID_STATUSES } from '@/lib/cryptomus'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  let data: any
  try {
    data = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!verifyWebhookSignature(data)) {
    console.error('[webhook] Invalid Cryptomus signature')
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const { status, order_id } = data

  // Only process successful payments
  if (!PAID_STATUSES.has(status)) {
    return NextResponse.json({ ok: true })
  }

  if (!order_id) {
    return NextResponse.json({ error: 'Missing order_id' }, { status: 400 })
  }

  const admin = createAdminClient()

  const { data: payment } = await admin
    .from('payments')
    .select('user_id, credits, status')
    .eq('id', order_id)
    .single()

  // Idempotency — skip if already credited
  if (!payment || payment.status === 'completed') {
    return NextResponse.json({ ok: true })
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('credits')
    .eq('id', payment.user_id)
    .single()

  await Promise.all([
    admin.from('profiles')
      .update({ credits: (profile?.credits ?? 0) + payment.credits })
      .eq('id', payment.user_id),
    admin.from('payments')
      .update({ status: 'completed' })
      .eq('id', order_id),
  ])

  console.log('[webhook] Cryptomus: credited', { order_id, credits: payment.credits })
  return NextResponse.json({ ok: true })
}
