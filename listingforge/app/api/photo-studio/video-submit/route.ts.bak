import { createClient, createAdminClient } from '@/lib/supabase/server'
import { buildVideoPrompt } from '@/lib/photo-studio-prompts'
import { NextResponse } from 'next/server'

export const maxDuration = 30

const VIDEO_CREDIT_COST = 15
// Configurable model — default to minimax/video-01
const VIDEO_MODEL = process.env.REPLICATE_VIDEO_MODEL || 'minimax/video-01'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!process.env.REPLICATE_API_TOKEN) {
    return NextResponse.json(
      { error: 'Video generation requires REPLICATE_API_TOKEN in environment. Add it to .env.local.' },
      { status: 503 }
    )
  }

  let body: any
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const {
    productName = '',
    description = '',
    keywords    = '',
    environment = 'studio_white',
    lighting    = 'studio_soft',
    style       = 'commercial',
    motion      = 'orbit',
  } = body

  if (!productName.trim()) {
    return NextResponse.json({ error: 'productName is required' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single()

  if (!profile || profile.credits < VIDEO_CREDIT_COST) {
    return NextResponse.json(
      { error: `Not enough credits. Video generation costs ${VIDEO_CREDIT_COST} credits.` },
      { status: 402 }
    )
  }

  // Deduct credits before submit
  const { error: deductErr } = await admin
    .from('profiles')
    .update({ credits: profile.credits - VIDEO_CREDIT_COST })
    .eq('id', user.id)
    .eq('credits', profile.credits)

  if (deductErr) {
    return NextResponse.json({ error: 'Credit deduction failed, please retry.' }, { status: 500 })
  }

  const prompt = buildVideoPrompt({ productName, description, keywords, environment, lighting, style, motion })

  try {
    const res = await fetch(
      `https://api.replicate.com/v1/models/${VIDEO_MODEL}/predictions`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.REPLICATE_API_TOKEN}`,
          'Content-Type':  'application/json',
        },
        body: JSON.stringify({
          input: {
            prompt,
            prompt_optimizer: true,
          },
        }),
      }
    )

    const prediction = await res.json()

    if (!res.ok || !prediction.id) {
      throw new Error(prediction.detail || prediction.error || `Replicate error ${res.status}`)
    }

    return NextResponse.json({
      predictionId:  prediction.id,
      promptUsed:    prompt,
      creditsUsed:   VIDEO_CREDIT_COST,
      creditsLeft:   profile.credits - VIDEO_CREDIT_COST,
    })
  } catch (e: any) {
    // Refund credits on failure
    await admin
      .from('profiles')
      .update({ credits: profile.credits })
      .eq('id', user.id)
      .catch(() => {})

    return NextResponse.json({ error: e.message || 'Video submission failed' }, { status: 500 })
  }
}
