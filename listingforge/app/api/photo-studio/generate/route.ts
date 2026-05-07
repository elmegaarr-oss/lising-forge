import { createClient, createAdminClient } from '@/lib/supabase/server'
import { buildPhotoPrompt, FORMAT_SIZES } from '@/lib/photo-studio-prompts'
import { NextResponse } from 'next/server'

export const maxDuration = 120

const PHOTO_CREDIT_COST = 3

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 503 })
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
    shotType    = 'front',
    style       = 'commercial',
    format      = '1:1',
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

  if (!profile || profile.credits < PHOTO_CREDIT_COST) {
    return NextResponse.json(
      { error: `Not enough credits. Photo generation costs ${PHOTO_CREDIT_COST} credits.` },
      { status: 402 }
    )
  }

  // Deduct credits (optimistic lock)
  const { error: deductErr } = await admin
    .from('profiles')
    .update({ credits: profile.credits - PHOTO_CREDIT_COST })
    .eq('id', user.id)
    .eq('credits', profile.credits)

  if (deductErr) {
    return NextResponse.json({ error: 'Credit deduction failed, please retry.' }, { status: 500 })
  }

  const prompt  = buildPhotoPrompt({ productName, description, keywords, environment, lighting, shotType, style })
  const imgSize = FORMAT_SIZES[format as keyof typeof FORMAT_SIZES]?.size ?? '1024x1024'

  try {
    const { default: OpenAI } = await import('openai')
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const res = await client.images.generate({
      model:   'dall-e-3',
      prompt,
      n:       1,
      size:    imgSize,
      quality: 'hd',
      style:   'natural',
    })

    const imageUrl = res.data?.[0]?.url
    const revised  = res.data?.[0]?.revised_prompt
    if (!imageUrl) throw new Error('DALL-E 3 returned no image URL')

    return NextResponse.json({
      imageUrl,
      revisedPrompt: revised,
      promptUsed:    prompt,
      creditsUsed:   PHOTO_CREDIT_COST,
      creditsLeft:   profile.credits - PHOTO_CREDIT_COST,
    })
  } catch (e: any) {
    // Refund credits on failure
    await admin
      .from('profiles')
      .update({ credits: profile.credits })
      .eq('id', user.id)
      .catch(() => {})

    let msg = e.message || 'Photo generation failed'
    if (e?.status === 400) msg = 'Generation rejected by content policy — try different description'
    if (e?.status === 429) msg = 'Rate limit — try again in a minute'
    if (e?.status === 401) msg = 'OpenAI API key invalid'

    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
