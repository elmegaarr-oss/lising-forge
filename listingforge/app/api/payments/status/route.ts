import { createClient, createAdminClient } from '@/lib/supabase/server'
import { getPaymentStatus } from '@/lib/nowpayments'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit polling to 1 req/2s per user
  if (!checkRateLimit('poll:' + user.id, 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const { searchParams } = new URL(request.url)
  const orderId = searchParams.get('order_id')
  if (!orderId) return NextResponse.json({ error: 'order_id required' }, { status: 400 })

  const admin = createAdminClient()
  const { data: payment } = await admin
    .from('payments')
    .select('id, user_id, credits, status, nowpayments_id, pay_address, pay_amount, expires_at')
    .eq('id', orderId)
    .eq('user_id', user.id)   // user can only poll their own payments
    .single()

  if (!payment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Already done
  if (payment.status === 'completed') {
    return NextResponse.json({ status: 'finished', credits_added: payment.credits })
  }

  // Check expiry
  if (payment.expires_at && new Date(payment.expires_at) < new Date()) {
    await admin.from('payments').update({ status: 'expired' }).eq('id', orderId).eq('status', 'pending')
    return NextResponse.json({ status: 'expired' })
  }

  if (!payment.nowpayments_id) {
    return NextResponse.json({ status: 'waiting' })
  }

  try {
    const np = await getPaymentStatus(payment.nowpayments_id)
    const liveStatus: string = np.payment_status ?? 'waiting'

    if (liveStatus === 'finished' || liveStatus === 'confirmed') {
      // Use the same atomic RPC — safe even if webhook already ran
      const { data: success } = await admin.rpc('complete_payment', {
        p_order_id: orderId,
        p_user_id:  payment.user_id,
        p_credits:  payment.credits,
      })

      if (success) {
        console.log('[status] credited via polling fallback, order:', orderId)
      }
      return NextResponse.json({ status: 'finished', credits_added: payment.credits })
    }

    if (liveStatus === 'failed' || liveStatus === 'expired') {
      await admin.from('payments').update({ status: liveStatus }).eq('id', orderId).eq('status', 'pending')
    }

    return NextResponse.json({
      status:        liveStatus,
      actually_paid: np.actually_paid ?? 0,
      pay_amount:    np.pay_amount ?? payment.pay_amount,
    })
  } catch (e: any) {
    console.error('[status] NowPayments poll error:', e.message)
    return NextResponse.json({ status: 'waiting' })
  }
}
