/**
 * SSE streaming endpoint.
 *
 * Поток данных:
 *   Browser ←SSE── Railway ←stream── cloudflared ←stream── Ollama (local)
 *
 * Ollama stream:true → первый токен ~1с после загрузки модели →
 * cloudflared видит непрерывный поток байтов → не закрывает по таймауту.
 * SSE к браузеру тоже живёт пока течёт поток.
 */
export const maxDuration = 120

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { generateListing } from '@/lib/openai'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

const VALID_PLATFORMS = new Set(['amazon', 'shopify', 'etsy', 'ebay', 'wildberries', 'general'])

function sseEvent(data: object): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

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

  if (typeof platform !== 'string' || !VALID_PLATFORMS.has(platform)) {
    return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
  }
  if (typeof language !== 'string' || language.length > 50) {
    return NextResponse.json({ error: 'Invalid language' }, { status: 400 })
  }
  if (typeof input !== 'object' || !input || typeof input.product_name !== 'string' || !input.product_name.trim()) {
    return NextResponse.json({ error: 'product_name is required' }, { status: 400 })
  }

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (data: object) => {
        try { controller.enqueue(sseEvent(data)) } catch {}
      }

      enqueue({ type: 'status', message: 'Connecting to model...' })

      try {
        const output = await generateListing(platform, language, input, (tokens) => {
          // Прогресс токенов → forwarded в браузер как SSE
          enqueue({ type: 'progress', tokens, message: `Generating... (${tokens} tokens)` })
        })

        await Promise.all([
          admin.from('profiles').update({ credits: profile.credits - 1 }).eq('id', user.id),
          admin.from('generations').insert({ user_id: user.id, platform, language, input, output })
        ])

        enqueue({ type: 'result', output, credits_left: profile.credits - 1 })
      } catch (e: any) {
        enqueue({ type: 'error', error: e.message })
      } finally {
        controller.close()
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    }
  })
}
