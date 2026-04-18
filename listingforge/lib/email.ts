/**
 * Email sending via Resend.
 * Env: RESEND_API_KEY, RESEND_FROM (optional, defaults to onboarding@resend.dev for testing)
 */

const FROM = process.env.RESEND_FROM || 'ListingForge <noreply@listingforge.xyz>'
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://listingforge.xyz'

function getResend() {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('RESEND_API_KEY is not set')
  const { Resend } = require('resend')
  return new Resend(key)
}

// ─── Welcome email ────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(to: string): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    console.log('[email] RESEND_API_KEY not set — skipping welcome email to', to)
    return
  }

  const resend = getResend()

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to ListingForge</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <a href="${SITE}" style="text-decoration:none;display:inline-flex;align-items:center;gap:8px;">
                <span style="font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
                  ⚡ ListingForge
                </span>
              </a>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#111111;border:1px solid #222222;border-radius:16px;padding:40px 36px;">

              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#ffffff;line-height:1.3;">
                Your account is ready 🎉
              </h1>
              <p style="margin:0 0 28px;font-size:15px;color:#9ca3af;line-height:1.6;">
                You have <strong style="color:#22c55e;">3 free credits</strong> waiting — enough to generate 3 complete product listings right now.
              </p>

              <!-- Steps -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #1f2937;">
                    <span style="color:#6366f1;font-weight:700;font-size:13px;">STEP 1</span><br/>
                    <span style="color:#e5e7eb;font-size:14px;">Go to <a href="${SITE}/generate" style="color:#6366f1;text-decoration:none;">Generate</a> and pick your platform (Amazon, Etsy, Shopify, etc.)</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #1f2937;">
                    <span style="color:#6366f1;font-weight:700;font-size:13px;">STEP 2</span><br/>
                    <span style="color:#e5e7eb;font-size:14px;">Enter your product name and a few key features — or just upload a photo</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;">
                    <span style="color:#6366f1;font-weight:700;font-size:13px;">STEP 3</span><br/>
                    <span style="color:#e5e7eb;font-size:14px;">Get a complete, SEO-optimized listing in under 30 seconds. Copy and publish.</span>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${SITE}/generate"
                       style="display:inline-block;background:#6366f1;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 36px;border-radius:10px;letter-spacing:-0.2px;">
                      Generate My First Listing →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Tips -->
              <p style="margin:28px 0 0;font-size:13px;color:#6b7280;line-height:1.7;">
                💡 <strong style="color:#9ca3af;">Pro tip:</strong> The more detail you give (key features, target audience, unique selling point), the better the output. Try the <strong style="color:#9ca3af;">Auto Mode</strong> if you just have a product name — it does the research for you.
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="margin:0;font-size:12px;color:#4b5563;line-height:1.6;">
                ListingForge · AI-powered listing generator<br/>
                <a href="${SITE}/dashboard" style="color:#6b7280;text-decoration:none;">Dashboard</a> ·
                <a href="${SITE}/terms" style="color:#6b7280;text-decoration:none;">Terms</a> ·
                <a href="${SITE}/privacy" style="color:#6b7280;text-decoration:none;">Privacy</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  try {
    await resend.emails.send({
      from:    FROM,
      to:      [to],
      subject: 'Your 3 free credits are ready — ListingForge',
      html,
    })
    console.log('[email] welcome sent to', to)
  } catch (err: any) {
    // Never throw — email failure must not break the auth flow
    console.error('[email] welcome send failed:', err?.message)
  }
}
