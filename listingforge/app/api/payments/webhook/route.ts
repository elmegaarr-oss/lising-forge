import { createAdminClient } from '@/lib/supabase/server'
import { verifyIpnSignature } from '@/lib/nowpayments'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const rawBody = await request.text()
  const sig = request.headers.get('x-nowpayments-sig') || ''

  if (!verifyIpnSignature(rawBody, sig)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const data = JSON.parse(rawBody)
  const { order_id, payment_status } = data

  if (payment_status !== 'finished' && payment_status !== 'confirmed') {
    return NextResponse.json({ ok: true })
  }

  const admin = createAdminClient()

  const { data: payment } = await admin
    .from('payments')
    .select('user_id, credits, status')
    .eq('id', order_id)
    .single()

  if (!payment || payment.status === 'completed') {
    return NextResponse.json({ ok: true }) // idempotent
  }

  // add credits + mark payment done (parallel)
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
      .eq('id', order_id)
  ])

  return NextResponse.json({ ok: true })
}
