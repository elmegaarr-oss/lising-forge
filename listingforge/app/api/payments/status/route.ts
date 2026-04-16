import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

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
    .select('status, credits')
    .eq('id', orderId)
    .eq('user_id', user.id)
    .single()

  if (!payment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (payment.status === 'completed') {
    return NextResponse.json({ status: 'completed', credits_added: payment.credits })
  }

  return NextResponse.json({ status: payment.status })
}
