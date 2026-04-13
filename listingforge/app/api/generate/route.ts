/**
 * SSE streaming endpoint — решает проблему 5-секундного таймаута тоннеля.
 * Сразу возвращает SSE-поток и шлёт heartbeat каждые 3с пока Ollama думает.
 * Тоннель (ngrok/cloudflared/etc) видит активный поток и не закрывает соединение.
 */
export const maxDuration = 120

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { generateListing } from '@/lib/openai'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

const VALID_PLATFORMS = new Set(['amazon', 'shopify', 'etsy', 'ebay', 'wildberries', 'general'])

// Простой хелпер — кодируем SSE-событие
function sseEvent(data: object): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`)
}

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

  if (typeof platform !== 'string' || !VALID_PLATFORMS.has(platform)) {
    return NextResponse.json({ error: 'Invalid platform' }, { status: 400 })
  }
  if (typeof language !== 'string' || language.length > 50) {
    return NextResponse.json({ error: 'Invalid language' }, { status: 400 })
  }
  if (typeof input !== 'object' || !input || typeof input.product_name !== 'string' || !input.product_name.trim()) {
    return NextResponse.json({ error: 'product_name is required' }, { status: 400 })
  }

  // Запускаем SSE-поток — тоннель сразу получает ответ и не закрывает соединение
  const stream = new ReadableStream({
    async start(controller) {
      // Сразу шлём первое событие — тоннель видит что соединение живое
      controller.enqueue(sseEvent({ type: 'status', message: 'Warming up model...' }))

      // Heartbeat каждые 3с — держим тоннель живым пока Ollama генерирует
      let elapsed = 0
      const heartbeat = setInterval(() => {
        elapsed += 3
        const message =
          elapsed < 10 ? 'Loading model into memory...' :
          elapsed < 30 ? 'Generating listing...' :
          elapsed < 60 ? 'Almost done...' :
          `Still working... (${elapsed}s)`
        try {
          controller.enqueue(sseEvent({ type: 'heartbeat', message, elapsed }))
        } catch {
          clearInterval(heartbeat)
        }
      }, 3000)

      try {
        const output = await generateListing(platform, language, input)

        // Списываем кредит + сохраняем генерацию
        await Promise.all([
          admin.from('profiles').update({ credits: profile.credits - 1 }).eq('id', user.id),
          admin.from('generations').insert({ user_id: user.id, platform, language, input, output })
        ])

        controller.enqueue(sseEvent({
          type: 'result',
          output,
          credits_left: profile.credits - 1
        }))
      } catch (e: any) {
        controller.enqueue(sseEvent({ type: 'error', error: e.message }))
      } finally {
        clearInterval(heartbeat)
        controller.close()
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no' // отключаем буферизацию в nginx/proxy
    }
  })
}
