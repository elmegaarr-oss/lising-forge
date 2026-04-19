import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { sendMessage, getFile, formatListing } from '@/lib/telegram'
import { generateListing, generateListingFromImage } from '@/lib/openai'

const VALID_PLATFORMS = ['amazon','shopify','etsy','ebay','wildberries','general']
const VALID_LANGUAGES = ['English','Russian','German','French','Spanish','Chinese','Japanese','Arabic']

const HELP_TEXT = `*ListingForge Bot* 🤖

Generate product listings right from Telegram\\.

*Commands:*
/connect TOKEN — link your ListingForge account
/balance — check your credit balance
/platform PLATFORM — set platform \\(amazon/shopify/etsy/ebay/wildberries/general\\)
/language LANGUAGE — set language \\(English/Russian/German/French/Spanish/Chinese/Japanese/Arabic\\)
/status — show account status & settings
/help — show this message

*Generate listing:*
• Send a *photo* of your product → AI generates listing \\(2 credits\\)
• Send *text* describing your product → AI generates listing \\(1 credit\\)

*Quick platform override in message:*
"yoga mat for etsy in German" → uses etsy \\+ German for that message

*Example:* "Stainless steel garlic press, dishwasher safe, for amazon"

💳 Buy credits at [listingforge\\.xyz/dashboard](https://listingforge.xyz/dashboard)
`

function extractPlatformAndLanguage(text: string): { platform?: string; language?: string } {
  const lower = text.toLowerCase()
  const platform = VALID_PLATFORMS.find(p => lower.includes(p))
  const language = VALID_LANGUAGES.find(l => lower.toLowerCase().includes(l.toLowerCase()))
  return { platform, language }
}

export async function POST(request: Request) {
  // Verify bot token in secret header (set when registering webhook)
  const secret = request.headers.get('x-telegram-bot-api-secret-token')
  if (process.env.TELEGRAM_WEBHOOK_SECRET && secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let update: any
  try { update = await request.json() }
  catch { return NextResponse.json({ ok: true }) }

  const msg = update.message
  if (!msg) return NextResponse.json({ ok: true })

  const chatId   = msg.chat.id
  const userId   = msg.from?.id
  const text     = msg.text ?? msg.caption ?? ''
  const photo    = msg.photo

  const admin = createAdminClient()

  // ── /start ──
  if (text === '/start' || text.startsWith('/start ')) {
    await sendMessage(chatId, HELP_TEXT)
    return NextResponse.json({ ok: true })
  }

  // ── /help ──
  if (text === '/help') {
    await sendMessage(chatId, HELP_TEXT)
    return NextResponse.json({ ok: true })
  }

  // ── /connect TOKEN ──
  if (text.startsWith('/connect ')) {
    const token = text.slice(9).trim()
    const { data: profile } = await admin
      .from('profiles')
      .select('id, telegram_token, telegram_token_exp')
      .eq('telegram_token', token)
      .gt('telegram_token_exp', new Date().toISOString())
      .single()

    if (!profile) {
      await sendMessage(chatId, '❌ Invalid or expired token. Generate a new one in your ListingForge dashboard.')
      return NextResponse.json({ ok: true })
    }

    await admin.from('telegram_connections').upsert({
      telegram_id: userId,
      user_id: profile.id,
      platform: 'amazon',
      language: 'English',
    }, { onConflict: 'telegram_id' })

    await admin.from('profiles').update({ telegram_token: null, telegram_token_exp: null }).eq('id', profile.id)

    await sendMessage(chatId, '✅ *Account connected!*\n\nYou can now send photos or describe products to generate listings.\n\nDefault: Amazon • English\nChange with /platform and /language')
    return NextResponse.json({ ok: true })
  }

  // ── /platform ──
  if (text.startsWith('/platform')) {
    const arg = text.slice(9).trim().toLowerCase()
    if (!VALID_PLATFORMS.includes(arg)) {
      await sendMessage(chatId, `Available platforms: ${VALID_PLATFORMS.join(', ')}`)
      return NextResponse.json({ ok: true })
    }
    await admin.from('telegram_connections').update({ platform: arg }).eq('telegram_id', userId)
    await sendMessage(chatId, `✅ Platform set to *${arg}*`)
    return NextResponse.json({ ok: true })
  }

  // ── /language ──
  if (text.startsWith('/language')) {
    const arg = text.slice(9).trim()
    const lang = VALID_LANGUAGES.find(l => l.toLowerCase() === arg.toLowerCase())
    if (!lang) {
      await sendMessage(chatId, `Available languages: ${VALID_LANGUAGES.join(', ')}`)
      return NextResponse.json({ ok: true })
    }
    await admin.from('telegram_connections').update({ language: lang }).eq('telegram_id', userId)
    await sendMessage(chatId, `✅ Language set to *${lang}*`)
    return NextResponse.json({ ok: true })
  }

  // ── /balance (alias) ──
  if (text === '/balance') {
    const { data: conn2 } = await admin.from('telegram_connections').select('user_id').eq('telegram_id', userId).single()
    if (!conn2) { await sendMessage(chatId, '\u26a0\ufe0f Not connected. Use /connect TOKEN to link your account.'); return NextResponse.json({ ok: true }) }
    const { data: prof2 } = await admin.from('profiles').select('credits').eq('id', conn2.user_id).single()
    await sendMessage(chatId, `\ud83d\udcb3 *Your balance:* ${prof2?.credits ?? 0} credits\n\n[Buy more credits](https://listingforge.xyz/dashboard)`)
    return NextResponse.json({ ok: true })
  }

  // ── /status ──
  if (text === '/status') {
    const { data: conn } = await admin.from('telegram_connections').select('user_id, platform, language').eq('telegram_id', userId).single()
    if (!conn) {
      await sendMessage(chatId, 'Not connected. Use /connect TOKEN to link your account.')
      return NextResponse.json({ ok: true })
    }
    const { data: profile } = await admin.from('profiles').select('credits').eq('id', conn.user_id).single()
    await sendMessage(chatId, `*Your status:*\n💳 Credits: *${profile?.credits ?? 0}*\n\ud83c\udfea Platform: ${conn.platform}\n\ud83c\udf10 Language: ${conn.language}\n\nChange with /platform or /language\n[Buy credits](https://listingforge.xyz/dashboard)`)
    return NextResponse.json({ ok: true })
  }

  // ── Generate listing (photo or text) ──
  const { data: conn } = await admin.from('telegram_connections').select('user_id, platform, language').eq('telegram_id', userId).single()

  if (!conn) {
    await sendMessage(chatId, '⚠️ Account not connected.\n\n1. Go to listingforge.xyz/dashboard\n2. Copy your Telegram token\n3. Send /connect YOUR_TOKEN here')
    return NextResponse.json({ ok: true })
  }

  const { data: profile } = await admin.from('profiles').select('credits').eq('id', conn.user_id).single()
  if (!profile || profile.credits < 1) {
    await sendMessage(chatId, '❌ No credits remaining. Buy more at listingforge.xyz/dashboard')
    return NextResponse.json({ ok: true })
  }

  // Detect platform/language override in message text
  const overrides = extractPlatformAndLanguage(text)
  const platform  = overrides.platform ?? conn.platform
  const language  = overrides.language ?? conn.language
  const creditCost = photo ? 2 : 1

  if (profile.credits < creditCost) {
    await sendMessage(chatId, `❌ Not enough credits. Photo mode costs 2 credits (you have ${profile.credits}).`)
    return NextResponse.json({ ok: true })
  }

  // Pre-deduct credits with optimistic lock
  const { error: deductErr } = await admin
    .from('profiles')
    .update({ credits: profile.credits - creditCost })
    .eq('id', conn.user_id)
    .eq('credits', profile.credits)

  if (deductErr) {
    await sendMessage(chatId, '❌ Failed to reserve credits. Please try again.')
    return NextResponse.json({ ok: true })
  }

  await sendMessage(chatId, `⏳ Generating ${platform} listing in ${language}... (${creditCost} credit${creditCost > 1 ? 's' : ''})`)

  try {
    let output: any

    if (photo) {
      // Get highest-res photo
      const fileId = photo[photo.length - 1]?.file_id
      if (!fileId) throw new Error('No photo file_id')
      const base64 = await getFile(fileId)
      if (!base64) throw new Error('Could not download photo')
      output = await generateListingFromImage(platform, language, base64, 'image/jpeg', {
        usp: text || '',
      })
    } else {
      output = await generateListing(platform, language, {
        product_name: text.slice(0, 200),
        tone: 'professional',
      })
    }

    // Credits already deducted; log generation
    await admin.from('generations').insert({
      user_id: conn.user_id, platform, language,
      mode: photo ? 'image' : 'text',
      credits_used: creditCost,
      input: { product_name: text.slice(0, 200) },
      output,
    })

    const formatted = formatListing(output, platform)
    const remaining = profile.credits - creditCost

    await sendMessage(chatId, formatted)
    await sendMessage(chatId, `✅ Done! Credits remaining: ${remaining}`)

  } catch (e: any) {
    // Refund on error
    await admin.from('profiles').update({ credits: profile.credits }).eq('id', conn.user_id).catch(() => {})
    await sendMessage(chatId, `❌ Generation failed: ${e.message}\nCredits refunded.`)
  }

  return NextResponse.json({ ok: true })
}
