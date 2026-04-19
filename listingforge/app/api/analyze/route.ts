export const maxDuration = 120

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { checkRateLimit, retryAfterSeconds } from '@/lib/ratelimit'
import { buildReviewAnalyzePrompt } from '@/lib/prompts'
import { NextResponse } from 'next/server'

const VALID_PLATFORMS = new Set(['amazon', 'shopify', 'etsy', 'ebay', 'wildberries', 'general'])

function sseEvent(data: object) {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!checkRateLimit(`analyze:${user.id}`, 1, 10_000)) {
    const wait = retryAfterSeconds(`analyze:${user.id}`, 10_000)
    return NextResponse.json({ error: `Wait ${wait}s`, retry_after: wait }, { status: 429 })
  }

  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('credits').eq('id', user.id).single()
  if (!profile || profile.credits < 1) return NextResponse.json({ error: 'No credits' }, { status: 402 })

  let body: any
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { platform, language, reviews, existingListing, tone } = body
  if (!VALID_PLATFORMS.has(platform)) return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
  if (!reviews?.trim()) return NextResponse.json({ error: 'reviews is required' }, { status: 400 })

  const prompt = buildReviewAnalyzePrompt(platform, language ?? 'English', reviews, existingListing, tone)

  const { count: paidCount } = await admin
    .from('payments').select('*', { count: 'exact', head: true })
    .eq('user_id', user.id).eq('status', 'completed')
  const isPaidUser = (paidCount ?? 0) > 0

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

  // Pre-deduct credits (optimistic lock — prevents race condition double-spend)
  const { error: deductError } = await admin
    .from('profiles')
    .update({ credits: profile.credits - 1 })
    .eq('id', user.id)
    .eq('credits', profile.credits)
  if (deductError) {
    return NextResponse.json({ error: 'Credit deduction failed, please retry.' }, { status: 500 })
  }

  const stream = new ReadableStream({
    async start(controller) {
      const enq = (d: object) => { try { controller.enqueue(sseEvent(d)) } catch {} }
      const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
      try {
        const stages = ['Analyzing buyer reviews...', 'Extracting pain points & language...', 'Identifying pre-purchase fears...', 'Rewriting listing to close objections...', 'Finalizing...']
        const { default: OpenAI } = await import('openai')
        const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
        const [res] = await Promise.all([
          client.chat.completions.create({ model: 'gpt-4o', messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' }, temperature: 0.75, max_tokens: 3000 }),
          (async () => { for (const s of stages) { enq({ type: 'status', message: s }); await sleep(900) } })(),
        ])
        const output = JSON.parse(res.choices[0].message.content!)
        // Credits already deducted before stream
        await Promise.all([
          admin.from('generations').insert({ user_id: user.id, platform, language: language ?? 'English', mode: 'review_analyze', credits_used: 1, input: { reviews: reviews.slice(0, 300), existing_listing: existingListing?.slice(0, 200) }, output }),
        ])
        enq({ type: 'result', output, credits_left: profile.credits - 1 })
      } catch (e: any) {
        // Refund on generation failure
        await admin.from('profiles').update({ credits: profile.credits }).eq('id', user.id).catch(() => {})
        enq({ type: 'error', error: e.message })
      }
      finally { controller.close() }
    },
  })

  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' } })
}
