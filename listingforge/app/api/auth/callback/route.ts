import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { isDisposableEmail } from '@/lib/disposable-emails'

// Max free-trial accounts per IP per rolling window
const IP_WINDOW_DAYS   = 7
const IP_MAX_ACCOUNTS  = 3   // > 3 accounts from same IP in 7 days → no free credits

function extractIP(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? 'unknown'
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const ref  = searchParams.get('ref')

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)

    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const admin  = createAdminClient()
      const ip     = extractIP(request)
      const email  = user.email ?? ''

      // ── Referral bonus ──────────────────────────────────────────
      if (ref && user.id !== ref) {
        try {
          await admin.rpc('claim_referral', {
            p_referrer_id: ref,
            p_referred_id: user.id,
          })
        } catch {}
      }

      // ── Abuse checks ────────────────────────────────────────────
      // Only run on first-time confirmation (welcome_sent not yet set)
      const { data: profile } = await admin
        .from('profiles')
        .select('welcome_sent, abuse_flag, registration_ip, credits')
        .eq('id', user.id)
        .single()

      const isFirstConfirm = profile && !profile.welcome_sent

      if (isFirstConfirm) {
        let abuseDetected = false

        // 1. Disposable email check
        if (isDisposableEmail(email)) {
          abuseDetected = true
          console.warn(`[abuse] disposable email: ${email}`)
        }

        // 2. IP abuse check — count accounts from same IP in last N days
        if (!abuseDetected && ip !== 'unknown') {
          const since = new Date(Date.now() - IP_WINDOW_DAYS * 86_400_000).toISOString()
          const { count } = await admin
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('registration_ip', ip)
            .gte('created_at', since)
          if ((count ?? 0) >= IP_MAX_ACCOUNTS) {
            abuseDetected = true
            console.warn(`[abuse] IP ${ip} has ${count} accounts in last ${IP_WINDOW_DAYS}d`)
          }
        }

        // Apply abuse action: zero credits, flag, record IP
        if (abuseDetected) {
          await admin.from('profiles').update({
            credits:           0,
            abuse_flag:        true,
            registration_ip:   ip,
            free_credits_given: 0,
          }).eq('id', user.id)
          console.warn(`[abuse] zeroed credits for user ${user.id}`)
        } else {
          // Record IP for future checks
          await admin.from('profiles').update({
            registration_ip:   ip,
            free_credits_given: profile?.credits ?? 3,
          }).eq('id', user.id)
        }

        // ── Welcome email ────────────────────────────────────────
        if (!abuseDetected && email) {
          try {
            const { sendWelcomeEmail } = await import('@/lib/email')
            await sendWelcomeEmail(email)
          } catch (e) {
            console.error('[callback] welcome email error:', e)
          }
        }

        // Mark welcome sent regardless (prevents re-running checks)
        await admin.from('profiles').update({ welcome_sent: true }).eq('id', user.id)
      }
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || origin
  return NextResponse.redirect(`${siteUrl}/dashboard`)
}
