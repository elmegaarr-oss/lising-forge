/**
 * Transactional emails via Resend.
 * Requires: RESEND_API_KEY, RESEND_FROM env vars.
 */

const FROM = process.env.RESEND_FROM || 'ListingForge <noreply@listingforge.xyz>'
const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://listingforge.xyz'

function getResend() {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('RESEND_API_KEY is not set')
  const { Resend } = require('resend')
  return new Resend(key)
}

// ─── Shared layout ────────────────────────────────────────────────────────────

function layout(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:28px;">
              <a href="${SITE}" style="text-decoration:none;">
                <span style="font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
                  &#9889; ListingForge
                </span>
              </a>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#111111;border:1px solid #1f2937;border-radius:16px;padding:36px 32px;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="margin:0;font-size:12px;color:#4b5563;line-height:1.8;">
                ListingForge &middot; AI product listing generator<br/>
                <a href="${SITE}/dashboard" style="color:#6b7280;text-decoration:none;">Dashboard</a> &nbsp;&middot;&nbsp;
                <a href="${SITE}/terms" style="color:#6b7280;text-decoration:none;">Terms</a> &nbsp;&middot;&nbsp;
                <a href="${SITE}/privacy" style="color:#6b7280;text-decoration:none;">Privacy</a> &nbsp;&middot;&nbsp;
                <a href="mailto:support@listingforge.xyz" style="color:#6b7280;text-decoration:none;">Support</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function ctaButton(href: string, label: string): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0;">
    <tr>
      <td align="center">
        <a href="${href}"
           style="display:inline-block;background:#6366f1;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 36px;border-radius:10px;letter-spacing:-0.2px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`
}

// ─── Welcome email ────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(to: string): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    console.log('[email] RESEND_API_KEY not set — skipping welcome email to', to)
    return
  }

  const content = `
    <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#ffffff;line-height:1.3;">
      Your account is ready &#127881;
    </h1>
    <p style="margin:0 0 28px;font-size:15px;color:#9ca3af;line-height:1.6;">
      You have <strong style="color:#22c55e;">3 free credits</strong> &mdash; 
      enough to generate 3 complete product listings right now.
      No card required.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #1f2937;">
          <span style="color:#6366f1;font-weight:700;font-size:12px;letter-spacing:0.05em;">STEP 1</span><br/>
          <span style="color:#e5e7eb;font-size:14px;line-height:1.6;">
            Go to <a href="${SITE}/generate" style="color:#6366f1;text-decoration:none;">Generate</a> 
            and pick your platform &mdash; Amazon, Etsy, Shopify, eBay or Wildberries
          </span>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #1f2937;">
          <span style="color:#6366f1;font-weight:700;font-size:12px;letter-spacing:0.05em;">STEP 2</span><br/>
          <span style="color:#e5e7eb;font-size:14px;line-height:1.6;">
            Enter your product name and a few features &mdash; or just upload a photo
          </span>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 0;">
          <span style="color:#6366f1;font-weight:700;font-size:12px;letter-spacing:0.05em;">STEP 3</span><br/>
          <span style="color:#e5e7eb;font-size:14px;line-height:1.6;">
            Get a complete SEO-optimized listing in under 30 seconds. Copy and publish.
          </span>
        </td>
      </tr>
    </table>

    ${ctaButton(`${SITE}/generate`, 'Generate My First Listing &rarr;')}

    <p style="margin:28px 0 0;font-size:13px;color:#6b7280;line-height:1.7;border-top:1px solid #1f2937;padding-top:20px;">
      <strong style="color:#9ca3af;">Pro tip:</strong> The more detail you provide 
      (features, target audience, unique selling point), the better the result. 
      Don&rsquo;t have details? Try <strong style="color:#9ca3af;">Auto Mode</strong> &mdash; 
      it researches the product for you automatically.
    </p>`

  const html = layout(content)

  try {
    const resend = getResend()
    await resend.emails.send({
      from:    FROM,
      to:      [to],
      subject: 'Your 3 free credits are ready — ListingForge',
      html,
    })
    console.log('[email] welcome sent to', to)
  } catch (err: any) {
    console.error('[email] welcome failed:', err?.message)
  }
}

// ─── Low credits warning ──────────────────────────────────────────────────────

export async function sendLowCreditsEmail(to: string, creditsLeft: number): Promise<void> {
  if (!process.env.RESEND_API_KEY) return

  const content = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#ffffff;line-height:1.3;">
      You&rsquo;re running low on credits
    </h1>
    <p style="margin:0 0 20px;font-size:15px;color:#9ca3af;line-height:1.6;">
      You have <strong style="color:#f97316;">${creditsLeft} credit${creditsLeft === 1 ? '' : 's'} left</strong>. 
      Top up now to keep generating listings without interruption.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      <tr>
        <td style="background:#111827;border:1px solid #1f2937;border-radius:10px;padding:16px 20px;">
          <p style="margin:0 0 4px;font-size:13px;color:#6b7280;">Most popular</p>
          <p style="margin:0 0 4px;font-size:18px;font-weight:700;color:#ffffff;">50 credits &mdash; $14.99</p>
          <p style="margin:0;font-size:13px;color:#9ca3af;">$0.30 per listing &middot; Credits never expire</p>
        </td>
      </tr>
    </table>

    ${ctaButton(`${SITE}/dashboard`, 'Top Up Credits &rarr;')}

    <p style="margin:20px 0 0;font-size:13px;color:#6b7280;line-height:1.6;">
      Payments are processed via cryptocurrency (USDT TRC-20). 
      Credits are added to your account within 3 minutes of confirmation.
    </p>`

  const html = layout(content)

  try {
    const resend = getResend()
    await resend.emails.send({
      from:    FROM,
      to:      [to],
      subject: `You have ${creditsLeft} credit${creditsLeft === 1 ? '' : 's'} left — ListingForge`,
      html,
    })
    console.log('[email] low-credits sent to', to)
  } catch (err: any) {
    console.error('[email] low-credits failed:', err?.message)
  }
}
