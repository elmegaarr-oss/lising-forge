import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// Returns user's pending (not-yet-completed) payments so dashboard can show live status
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ payments: [] })

  const admin = createAdminClient()
  const { data } = await admin
    .from('payments')
    .select('id, credits, pay_amount, pay_currency, expires_at, nowpayments_id, created_at, package_id, amount_usd')
    .eq('user_id', user.id)
    .eq('status', 'pending')
    .not('nowpayments_id', 'is', null)
    .order('created_at', { ascending: false })
    .limit(3)

  // Filter out expired
  const active = (data ?? []).filter((p: any) =>
    !p.expires_at || new Date(p.expires_at) > new Date()
  )

  return NextResponse.json({ payments: active })
}
