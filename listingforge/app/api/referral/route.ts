import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/referral — get current user's referral stats
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { data: referrals, count } = await admin
    .from('referrals')
    .select('id, created_at', { count: 'exact' })
    .eq('referrer_id', user.id)
    .eq('credited', true)

  return NextResponse.json({
    referral_code: user.id,
    total_referrals: count ?? 0,
    credits_earned: (count ?? 0) * 5,
  })
}

// POST /api/referral/claim — called after registration with ref code
export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: any
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { referrer_id } = body
  if (!referrer_id || typeof referrer_id !== 'string') {
    return NextResponse.json({ error: 'referrer_id required' }, { status: 400 })
  }
  if (referrer_id === user.id) {
    return NextResponse.json({ error: 'Cannot refer yourself' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data: success } = await admin.rpc('claim_referral', {
    p_referrer_id: referrer_id,
    p_referred_id: user.id,
  })

  if (!success) {
    return NextResponse.json({ error: 'Referral already claimed or invalid code' }, { status: 409 })
  }

  return NextResponse.json({ success: true, bonus_credits: 5 })
}
