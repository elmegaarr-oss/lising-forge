import { createClient, createAdminClient } from '@/lib/supabase/server'
import { generateProductImage } from '@/lib/openai'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

const IMAGE_CREDIT_COST = 2

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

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

  const admin = createAdminClient()

  // Check if paid user — free trial users cannot use image generation
  const { count: paidCount } = await admin
    .from('payments')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('status', 'completed')

  if ((paidCount ?? 0) === 0) {
    return NextResponse.json(
      { error: 'Image generation is available for paid users only. Purchase credits to unlock it.' },
      { status: 403 }
    )
  }

  // Check and deduct credits atomically
  const { data: profile } = await admin
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single()

  if (!profile || profile.credits < IMAGE_CREDIT_COST) {
    return NextResponse.json(
      { error: `Not enough credits. Image generation costs ${IMAGE_CREDIT_COST} credits.` },
      { status: 402 }
    )
  }

  // Deduct first, then generate (prevents free usage on errors)
  const { error: deductError } = await admin
    .from('profiles')
    .update({ credits: profile.credits - IMAGE_CREDIT_COST })
    .eq('id', user.id)
    .eq('credits', profile.credits) // optimistic lock

  if (deductError) {
    return NextResponse.json({ error: 'Credit deduction failed, please retry.' }, { status: 500 })
  }

  try {
    const imageUrl = await generateProductImage(
      title,
      typeof description === 'string' ? description : ''
    )
    return NextResponse.json({ imageUrl, creditsUsed: IMAGE_CREDIT_COST })
  } catch (e: any) {
    // Refund credits on generation failure
    await admin.from('profiles').update({ credits: profile.credits }).eq('id', user.id)
    console.error('[generate-image]', e.message)
    return NextResponse.json({ error: e.message || 'Image generation failed' }, { status: 500 })
  }
}
