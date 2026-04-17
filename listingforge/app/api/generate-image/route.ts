import { createClient } from '@/lib/supabase/server'
import { generateProductImage } from '@/lib/openai'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // 5 image generations per 10 minutes per user
  if (!checkRateLimit(`imggen:${user.id}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Rate limit exceeded. Try again in a few minutes.' }, { status: 429 })
  }

  let body: any
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { title, description } = body
  if (!title || typeof title !== 'string') {
    return NextResponse.json({ error: 'title is required' }, { status: 400 })
  }

  try {
    const imageUrl = await generateProductImage(
      title,
      typeof description === 'string' ? description : ''
    )
    return NextResponse.json({ imageUrl })
  } catch (e: any) {
    console.error('[generate-image]', e.message)
    return NextResponse.json({ error: e.message || 'Image generation failed' }, { status: 500 })
  }
}
