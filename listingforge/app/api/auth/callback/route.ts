import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const ref  = searchParams.get('ref')

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)

    const { data: { user } } = await supabase.auth.getUser()

    // Referral bonus
    if (user && ref && user.id !== ref) {
      try {
        const admin = createAdminClient()
        await admin.rpc('claim_referral', {
          p_referrer_id: ref,
          p_referred_id: user.id,
        })
      } catch {}
    }

    // Welcome email - once per user on first confirmation
    if (user?.email) {
      try {
        const admin = createAdminClient()
        const { data: profile } = await admin
          .from('profiles')
          .select('welcome_sent')
          .eq('id', user.id)
          .single()

        if (profile && !profile.welcome_sent) {
          const { sendWelcomeEmail } = await import('@/lib/email')
          await sendWelcomeEmail(user.email)
          await admin
            .from('profiles')
            .update({ welcome_sent: true })
            .eq('id', user.id)
        }
      } catch (e) {
        console.error('[callback] welcome email error:', e)
      }
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || origin
  return NextResponse.redirect(`${siteUrl}/dashboard`)
}
