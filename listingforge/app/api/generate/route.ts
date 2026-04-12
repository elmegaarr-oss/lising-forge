// Allow up to 120s — Ollama needs time to load 4GB model into RAM on cold start
export const maxDuration = 120

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { generateListing } from '@/lib/openai'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

const VALID_PLATFORMS = new Set(['amazon', 'shopify', 'etsy', 'ebay', 'wildberries', 'general'])

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // 20 generations per hour per user
  if (!checkRateLimit(`gen:${user.id}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Rate limit exceeded. Max 20 generations per hour.' }, { status: 429 })
  }

  const admin = createAdminClient()

  const { data: profile } = await admin
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single()

  if (!profile || profile.credits < 1) {
    return NextResponse.json({ error: 'No credits' }, { status: 402 })
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { platform, language, input } = body

  // Basic input validation
  if (typeof platform !== 'string' || !VALID_PLATFORMS.has(platform)) {
    return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
  }
  if (typeof language !== 'string' || language.length > 50) {
    return NextResponse.json({ error: 'Invalid language' }, { status: 400 })
  }
  if (typeof input !== 'object' || !input || typeof input.product_name !== 'string' || !input.product_name.trim()) {
    return NextResponse.json({ error: 'product_name is required' }, { status: 400 })
  }

  try {
    const output = await generateListing(platform, language, input)

    // deduct credit + save generation (parallel)
    await Promise.all([
      admin.from('profiles').update({ credits: profile.credits - 1 }).eq('id', user.id),
      admin.from('generations').insert({ user_id: user.id, platform, language, input, output })
    ])

    return NextResponse.json({ output, credits_left: profile.credits - 1 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
