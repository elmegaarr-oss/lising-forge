import { createAdminClient } from '@/lib/supabase/server'
import { verifyLsSignature } from '@/lib/lemonsqueezy'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const rawBody = await request.text()
  const sig = request.headers.get('x-signature') ?? ''

  if (!verifyLsSignature(rawBody, sig)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let data: any
  try {
    data = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const eventName: string = data.meta?.event_name ?? ''

  // Only process paid orders
  if (eventName !== 'order_created') {
    return NextResponse.json({ ok: true })
  }

  const orderStatus: string = data.data?.attributes?.status ?? ''
  if (orderStatus !== 'paid') {
    return NextResponse.json({ ok: true })
  }

  const custom = data.meta?.custom_data
  const orderId: string = custom?.order_id ?? ''
  const userId: string = custom?.user_id ?? ''

  if (!orderId || !userId) {
    console.error('LemonSqueezy webhook: missing custom_data', { orderId, userId })
    return NextResponse.json({ error: 'Missing custom data' }, { status: 400 })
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

  // Safety — ensure the order belongs to the claimed user
  if (payment.user_id !== userId) {
    console.error('LemonSqueezy webhook: user_id mismatch', { orderId, claimed: userId, stored: payment.user_id })
    return NextResponse.json({ error: 'User mismatch' }, { status: 400 })
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('credits')
    .eq('id', userId)
    .single()

  await Promise.all([
    admin.from('profiles')
      .update({ credits: (profile?.credits ?? 0) + payment.credits })
      .eq('id', userId),
    admin.from('payments')
      .update({ status: 'completed' })
      .eq('id', orderId),
  ])

  return NextResponse.json({ ok: true })
}
