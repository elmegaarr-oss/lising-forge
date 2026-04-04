import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { createPayment, CREDIT_PACKAGES } from '@/lib/nowpayments'
import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { packageId } = await request.json()
  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) return NextResponse.json({ error: 'Invalid package' }, { status: 400 })

  const orderId = randomUUID()
  const admin = createAdminClient()

  // save pending payment
  await admin.from('payments').insert({
    id: orderId,
    user_id: user.id,
    credits: pkg.credits,
    amount_usd: pkg.price,
    package_id: packageId,
    status: 'pending'
  })

  const payment = await createPayment(packageId, user.id, orderId)
  return NextResponse.json({ payment_url: payment.invoice_url, payment_id: payment.payment_id })
}
