import { createClient, createAdminClient } from '@/lib/supabase/server'
import { getPaymentStatus } from '@/lib/nowpayments'
import { NextResponse } from 'next/server'

// Called on dashboard load — recovers any payments that completed while modal was closed
export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: false }, { status: 401 })

  const admin = createAdminClient()

  // Find all non-expired pending payments with a nowpayments_id
  const { data: pending } = await admin
    .from('payments')
    .select('id, credits, nowpayments_id, expires_at')
    .eq('user_id', user.id)
    .eq('status', 'pending')
    .not('nowpayments_id', 'is', null)
    .order('created_at', { ascending: false })
    .limit(5)

  if (!pending?.length) return NextResponse.json({ recovered: 0 })

  let recovered = 0

  for (const payment of pending) {
    // Skip expired
    if (payment.expires_at && new Date(payment.expires_at) < new Date()) {
      await admin.from('payments').update({ status: 'expired' })
        .eq('id', payment.id).eq('status', 'pending')
      continue
    }

    try {
      const np = await getPaymentStatus(payment.nowpayments_id)
      const st: string = np.payment_status ?? 'waiting'

      if (st === 'finished' || st === 'confirmed') {
        const { data: success } = await admin.rpc('complete_payment', {
          p_order_id: payment.id,
          p_user_id:  user.id,
          p_credits:  payment.credits,
        })
        if (success) {
          recovered++
          console.log('[recover] credited missed payment:', payment.id, 'credits:', payment.credits)
        }
      } else if (st === 'failed' || st === 'expired') {
        await admin.from('payments').update({ status: st })
          .eq('id', payment.id).eq('status', 'pending')
      }
    } catch (e: any) {
      console.error('[recover] error checking payment:', payment.id, e?.message)
    }
  }

  return NextResponse.json({ recovered })
}
