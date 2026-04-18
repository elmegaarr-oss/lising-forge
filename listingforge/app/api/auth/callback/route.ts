import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const ref  = searchParams.get('ref')   // referral code (= referrer's user ID)

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)

    // If ref param present, claim referral bonus for both users
    if (ref) {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user && user.id !== ref) {
          const admin = createAdminClient()
          await admin.rpc('claim_referral', {
            p_referrer_id: ref,
            p_referred_id: user.id,
          })
        }
      } catch {}
    }
  }

  return NextResponse.redirect(`${origin}/dashboard`)
}
