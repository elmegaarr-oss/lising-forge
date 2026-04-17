import { createAdminClient } from '@/lib/supabase/server'
import { verifyIpnSignature } from '@/lib/nowpayments'
import { NextResponse } from 'next/server'

const TERMINAL_STATUSES = new Set(['finished', 'confirmed'])

export async function POST(request: Request) {
  const rawBody = await request.text()
  const sig = request.headers.get('x-nowpayments-sig') || ''

  if (!verifyIpnSignature(rawBody, sig)) {
    console.warn('[webhook] invalid IPN signature')
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let data: any
  try { data = JSON.parse(rawBody) } catch {
    return NextResponse.json({ error: 'Bad JSON' }, { status: 400 })
  }

  const { order_id, payment_status } = data

  if (!TERMINAL_STATUSES.has(payment_status)) {
    // Non-terminal status (waiting, confirming, etc.) — acknowledge and skip
    return NextResponse.json({ ok: true })
  }

  if (!order_id || typeof order_id !== 'string') {
    return NextResponse.json({ error: 'Missing order_id' }, { status: 400 })
  }

  const admin = createAdminClient()

  // Fetch payment to get user_id and credits
  const { data: payment, error: fetchErr } = await admin
    .from('payments')
    .select('user_id, credits, status')
    .eq('id', order_id)
    .single()

  if (fetchErr || !payment) {
    console.error('[webhook] payment not found:', order_id)
    return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
  }

  // Idempotency check — fast path before hitting the DB function
  if (payment.status === 'completed') {
    console.log('[webhook] already completed, skipping:', order_id)
    return NextResponse.json({ ok: true })
  }

  // Atomic completion: marks payment completed + adds credits in one transaction
  // Returns false if another process already completed it (race condition safe)
  const { data: success, error: rpcErr } = await admin.rpc('complete_payment', {
    p_order_id: order_id,
    p_user_id:  payment.user_id,
    p_credits:  payment.credits,
  })

  if (rpcErr) {
    console.error('[webhook] complete_payment RPC error:', rpcErr.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  if (success) {
    console.log('[webhook] completed order:', order_id, 'credits:', payment.credits)
  } else {
    console.log('[webhook] already completed by concurrent process:', order_id)
  }

  return NextResponse.json({ ok: true })
}
