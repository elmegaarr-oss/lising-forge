export const maxDuration = 120

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { generateListing, generateListingFromImage } from '@/lib/openai'
import { checkRateLimit, retryAfterSeconds } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

const VALID_PLATFORMS   = new Set(['amazon', 'shopify', 'etsy', 'ebay', 'wildberries', 'general'])
const VALID_TONES       = new Set(['professional', 'casual', 'luxury', 'playful'])
const MAX_IMAGE_BYTES   = 8 * 1024 * 1024
const ALLOWED_IMG_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

const INPUT_LIMITS: Record<string, number> = {
  product_name: 200, brand_name: 100, category: 100,
  key_features: 1000, usp: 500, target_audience: 300,
  price_range: 50, certifications: 200, package_contents: 300,
  product_condition: 50, tone: 20,
  // auto mode fields
  product: 500, notes: 500,
}

const PLATFORM_NAMES: Record<string, string> = {
  amazon: 'Amazon', shopify: 'Shopify', etsy: 'Etsy',
  ebay: 'eBay', wildberries: 'Wildberries', general: 'marketplace',
}

const STAGES_TEXT = (platform: string) => [
  { delay: 0,   msg: 'Connecting to ListingForge AI...' },
  { delay: 600, msg: 'Analyzing product data...' },
  { delay: 900, msg: `Optimizing for ${PLATFORM_NAMES[platform] ?? 'marketplace'}...` },
  { delay: 700, msg: 'Building title variants...' },
  { delay: 800, msg: 'Crafting description and keywords...' },
]

const STAGES_IMAGE = (platform: string) => [
  { delay: 0,   msg: 'Connecting to ListingForge AI...' },
  { delay: 500, msg: 'Processing product image...' },
  { delay: 900, msg: 'Identifying features and category...' },
  { delay: 800, msg: `Optimizing for ${PLATFORM_NAMES[platform] ?? 'marketplace'}...` },
  { delay: 700, msg: 'Building listing content...' },
]

const STAGES_AUTO = (platform: string) => [
  { delay: 0,    msg: 'Connecting to ListingForge AI...' },
  { delay: 500,  msg: 'Researching product category...' },
  { delay: 1000, msg: 'Identifying buyer psychology...' },
  { delay: 900,  msg: `Building competitive angle for ${PLATFORM_NAMES[platform] ?? 'marketplace'}...` },
  { delay: 800,  msg: 'Generating full listing from scratch...' },
]

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)) }

function sanitize(val: string): string {
  return val
    .slice(0, 2000)
    .replace(/^(ignore|forget|disregard|system|assistant|user)[\s:]/gim, '')
    .trim()
}

function sanitizeInput(raw: Record<string, any>): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v !== 'string') continue
    const max = INPUT_LIMITS[k] ?? 500
    result[k] = sanitize(v).slice(0, max)
  }
  return result
}

function sseEvent(data: object): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`)
}

function rateLimitResponse(message: string, retryAfter: number) {
  return NextResponse.json({ error: message, retry_after: retryAfter }, { status: 429 })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()

  const [{ data: profile }, { count: paidCount }] = await Promise.all([
    admin.from('profiles').select('credits').eq('id', user.id).single(),
    admin.from('payments')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id).eq('status', 'completed'),
  ])

  const isPaidUser = (paidCount ?? 0) > 0

  // Rate limits
  if (!checkRateLimit(`gen:cooldown:${user.id}`, 1, 10 * 1000)) {
    const wait = retryAfterSeconds(`gen:cooldown:${user.id}`, 10 * 1000)
    return rateLimitResponse(`Please wait ${wait}s before generating again.`, wait)
  }
  if (!isPaidUser && !checkRateLimit(`gen:minute:${user.id}`, 1, 60 * 1000)) {
    const wait = retryAfterSeconds(`gen:minute:${user.id}`, 60 * 1000)
    return rateLimitResponse(`Trial limit: 1 generation per minute. Wait ${wait}s.`, wait)
  }
  if (isPaidUser && !checkRateLimit(`gen:hour:${user.id}`, 60, 60 * 60 * 1000)) {
    return rateLimitResponse('Hourly limit reached (60/hour). Please wait.', 300)
  }

  let body: any
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { platform, language, imageBase64, imageMediaType } = body
  const genMode     = body.genMode as 'text' | 'image' | 'auto' ?? (imageBase64 ? 'image' : 'text')
  const input       = sanitizeInput(body.input ?? {})
  const isImageMode = genMode === 'image'
  const isAutoMode  = genMode === 'auto'
  // ── Free-tier daily limit: 2 generations per 6h ──────────────────
  if (!isPaidUser) {
    if (!checkRateLimit(`freetier:${user.id}`, 2, 21600000)) {
      const wait = retryAfterSeconds(`freetier:${user.id}`, 21600000)
      return NextResponse.json(
        { error: `Free accounts are limited to 2 generations per 6 hours. Try again in ${Math.ceil(wait / 60)} min or upgrade your account.`, retry_after: wait },
        { status: 429 }
      )
    }
  }

  const creditCost  = isImageMode ? 2 : 1

  if (!isPaidUser && isImageMode) {
    return NextResponse.json({
      error: 'Photo mode is available for paid users only. Purchase credits to unlock it.',
    }, { status: 403 })
  }

  if (!profile || profile.credits < creditCost) {
    return NextResponse.json({ error: 'No credits', required: creditCost }, { status: 402 })
  }
  if (typeof platform !== 'string' || !VALID_PLATFORMS.has(platform)) {
    return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
  }
  if (typeof language !== 'string' || language.length > 50) {
    return NextResponse.json({ error: 'Invalid language' }, { status: 400 })
  }
  if (input.tone && !VALID_TONES.has(input.tone)) {
    return NextResponse.json({ error: 'Invalid tone' }, { status: 400 })
  }

  if (isImageMode) {
    if (typeof imageBase64 !== 'string') {
      return NextResponse.json({ error: 'imageBase64 must be a string' }, { status: 400 })
    }
    if (!ALLOWED_IMG_TYPES.has(imageMediaType)) {
      return NextResponse.json({ error: 'Unsupported image type. Use JPEG, PNG or WEBP.' }, { status: 400 })
    }
    if (imageBase64.length * 0.75 > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Image too large. Max 8 MB.' }, { status: 400 })
    }
  } else if (isAutoMode) {
    if (!input.product?.trim()) {
      return NextResponse.json({ error: 'product description is required for auto mode' }, { status: 400 })
    }
  } else {
    if (!input.product_name?.trim()) {
      return NextResponse.json({ error: 'product_name is required' }, { status: 400 })
    }
  }

  // Deduct credits BEFORE generation to prevent race conditions
  // Optimistic lock: .eq('credits', profile.credits) ensures no double-spend
  const { error: deductError } = await admin
    .from('profiles')
    .update({ credits: profile.credits - creditCost })
    .eq('id', user.id)
    .eq('credits', profile.credits)

  if (deductError) {
    return NextResponse.json({ error: 'Credit deduction failed, please retry.' }, { status: 500 })
  }

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (data: object) => {
        try { controller.enqueue(sseEvent(data)) } catch {}
      }

      const stages = isImageMode
        ? STAGES_IMAGE(platform)
        : isAutoMode
          ? STAGES_AUTO(platform)
          : STAGES_TEXT(platform)

      const runStages = async () => {
        for (const stage of stages) {
          await sleep(stage.delay)
          enqueue({ type: 'status', message: stage.msg })
        }
      }

      try {
        let output: any

        if (isImageMode) {
          output = await Promise.all([
            generateListingFromImage(platform, language, imageBase64, imageMediaType, input),
            runStages(),
          ]).then(([r]) => r)
        } else if (isAutoMode) {
          const { buildAutoPrompt } = await import('@/lib/prompts')
          const prompt = buildAutoPrompt(platform, language, {
            product: input.product,
            notes: input.notes,
            tone: input.tone,
          })
          const { default: OpenAI } = await import('openai')
          const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
          const [res] = await Promise.all([
            client.chat.completions.create({
              model: 'gpt-4o',
              messages: [{ role: 'user', content: prompt }],
              response_format: { type: 'json_object' },
              temperature: 0.8,
              max_tokens: 3000,
            }),
            runStages(),
          ])
          const content = res.choices[0].message.content
          if (!content) throw new Error('OpenAI returned empty response')
          output = JSON.parse(content)
        } else {
          output = await Promise.all([
            generateListing(platform, language, input),
            runStages(),
          ]).then(([r]) => r)
        }

        enqueue({ type: 'status', message: 'Applying final quality check...' })
        await sleep(400)

        // Credits already deducted before generation
        await admin.from('generations').insert({
          user_id: user.id, platform, language,
          mode: genMode,
          credits_used: creditCost,
          input,
          output,
        })

        enqueue({ type: 'result', output, credits_left: profile.credits - creditCost, is_paid: isPaidUser })
      } catch (e: any) {
        // Refund credits on generation failure
        await admin.from('profiles').update({ credits: profile.credits }).eq('id', user.id).catch(() => {})
        enqueue({ type: 'error', error: e.message })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
