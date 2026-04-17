import { createAdminClient } from '@/lib/supabase/server'
import { verifyWebhookSignature, PAID_STATUSES } from '@/lib/oxapay'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const rawBody  = await request.text()
  const hmacHeader = request.headers.get('hmac') ?? ''

  if (!verifyWebhookSignature(rawBody, hmacHeader)) {
    console.error('[webhook] Invalid Oxapay HMAC signature')
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let data: any
  try { data = JSON.parse(rawBody) }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { status, orderId } = data

  if (!PAID_STATUSES.has(status)) {
    return NextResponse.json({ ok: true })
  }

  if (!orderId) {
    console.error('[webhook] Oxapay: missing orderId in payload')
    return NextResponse.json({ error: 'Missing orderId' }, { status: 400 })
  }

  const admin = createAdminClient()

  const { data: payment } = await admin
    .from('payments')
    .select('user_id, credits, status')
    .eq('id', orderId)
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
      .eq('id', orderId),
  ])

  console.log('[webhook] Oxapay: credited', { orderId, credits: payment.credits })

  // Oxapay requires plain "ok" response
  return new Response('ok', { status: 200 })
}
