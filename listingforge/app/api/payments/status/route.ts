import { createClient, createAdminClient } from '@/lib/supabase/server'
import { getPaymentStatus } from '@/lib/nowpayments'
import { NextResponse } from 'next/server'

const TERMINAL = new Set(['finished', 'confirmed', 'failed', 'expired'])

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const orderId = searchParams.get('order_id')
  if (!orderId) return NextResponse.json({ error: 'order_id required' }, { status: 400 })

  const admin = createAdminClient()
  const { data: payment } = await admin
    .from('payments')
    .select('id, user_id, credits, status, nowpayments_id, pay_address, pay_amount, expires_at')
    .eq('id', orderId)
    .eq('user_id', user.id) // security: only owner can poll
    .single()

  if (!payment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Already completed in our DB — return immediately
  if (payment.status === 'completed') {
    return NextResponse.json({ status: 'finished', credits_added: payment.credits })
  }

  // Poll NowPayments API for live status
  if (!payment.nowpayments_id) {
    return NextResponse.json({ status: 'waiting' })
  }

  try {
    const np = await getPaymentStatus(payment.nowpayments_id)
    const liveStatus: string = np.payment_status ?? 'waiting'

    // If terminal success and not yet marked — credit here as safety net
    // (webhook is primary, this is backup)
    if ((liveStatus === 'finished' || liveStatus === 'confirmed') && payment.status !== 'completed') {
      const { data: profile } = await admin
        .from('profiles').select('credits').eq('id', payment.user_id).single()

      await Promise.all([
        admin.from('profiles')
          .update({ credits: (profile?.credits ?? 0) + payment.credits })
          .eq('id', payment.user_id),
        admin.from('payments')
          .update({ status: 'completed' })
          .eq('id', orderId),
      ])

      console.log('[payments/status] credited via polling fallback, order:', orderId)
      return NextResponse.json({ status: 'finished', credits_added: payment.credits })
    }

    return NextResponse.json({
      status:          liveStatus,
      actually_paid:   np.actually_paid ?? 0,
      pay_amount:      np.pay_amount ?? payment.pay_amount,
    })
  } catch (e: any) {
    console.error('[payments/status] NowPayments poll failed:', e.message)
    // Return last known DB status on API error
    return NextResponse.json({ status: 'waiting' })
  }
}
