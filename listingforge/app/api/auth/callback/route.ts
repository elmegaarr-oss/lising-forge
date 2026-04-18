import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const ref  = searchParams.get('ref')

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)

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

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || origin
  return NextResponse.redirect(`${siteUrl}/dashboard`)
}
