export const maxDuration = 120

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { checkRateLimit, retryAfterSeconds } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

function sseEvent(data: object) {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`)
}

import { buildSeasonalRefreshPrompt } from '@/lib/prompts'

const CREDIT_COST = 1
const VALID_PLATFORMS = new Set(['amazon','shopify','etsy','ebay','wildberries','general'])

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!checkRateLimit(`seasonal:${user.id}`, 1, 10_000))
    return NextResponse.json({ error: 'Please wait 10s.' }, { status: 429 })

  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('credits').eq('id', user.id).single()
  if (!profile || profile.credits < CREDIT_COST)
    return NextResponse.json({ error: 'No credits', required: CREDIT_COST }, { status: 402 })

  let body: any
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { platform = 'amazon', language = 'English', existingListing, season } = body
  if (!VALID_PLATFORMS.has(platform)) return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
  if (!existingListing?.trim()) return NextResponse.json({ error: 'existingListing required' }, { status: 400 })
  if (!season?.trim()) return NextResponse.json({ error: 'season required' }, { status: 400 })

  // ── isPaidUser + free-tier 2/6h limit ───────────────────────────────────────
  const { count: paidCount } = await admin
    .from('payments').select('*', { count: 'exact', head: true })
    .eq('user_id', user.id).eq('status', 'completed')
  const isPaidUser = (paidCount ?? 0) > 0

  if (!isPaidUser) {
    if (!checkRateLimit(`freetier:${user.id}`, 2, 6 * 3600 * 1000)) {
      const wait = retryAfterSeconds(`freetier:${user.id}`, 6 * 3600 * 1000)
      return NextResponse.json(
        { error: `Free accounts are limited to 2 generations per 6 hours. Try again in ${Math.ceil(wait / 60)} min or upgrade your account.`, retry_after: wait },
        { status: 429 }
      )
    }
  }

  const { error: deductError } = await admin
    .from('profiles').update({ credits: profile.credits - CREDIT_COST })
    .eq('id', user.id).eq('credits', profile.credits)
  if (deductError) return NextResponse.json({ error: 'Credit deduction failed' }, { status: 500 })

  const stream = new ReadableStream({
    async start(controller) {
      const enq = (d: object) => { try { controller.enqueue(sseEvent(d)) } catch {} }
      const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
      try {
        const prompt = buildSeasonalRefreshPrompt(platform, language, existingListing, season)
        const stages = ['Reading your listing...', `Applying ${season} strategy...`, 'Weaving in seasonal keywords...', 'Finalizing...']
        const { default: OpenAI } = await import('openai')
        const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
        const [res] = await Promise.all([
          client.chat.completions.create({
            model: 'gpt-4o', messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' }, temperature: 0.75, max_tokens: 4000,
          }),
          (async () => { for (const s of stages) { enq({ type: 'status', message: s }); await sleep(800) } })(),
        ])
        const output = JSON.parse(res.choices[0].message.content!)
        await admin.from('generations').insert({
          user_id: user.id, platform, language,
          mode: 'seasonal_refresh', credits_used: CREDIT_COST,
          input: { existing_listing: existingListing.slice(0, 300), season }, output,
        })
        enq({ type: 'result', output, credits_left: profile.credits - CREDIT_COST })
      } catch (e: any) {
        await admin.from('profiles').update({ credits: profile.credits }).eq('id', user.id).catch(() => {})
        enq({ type: 'error', error: e.message })
      } finally { controller.close() }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' },
  })
}
