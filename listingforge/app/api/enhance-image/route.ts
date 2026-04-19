export const maxDuration = 120

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'

const CREDIT_COST      = 2
const MAX_IMAGE_BYTES  = 8 * 1024 * 1024
const ALLOWED_TYPES    = new Set(['image/jpeg', 'image/png', 'image/webp'])

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!checkRateLimit(`enhance:${user.id}`, 3, 10 * 60_000))
    return NextResponse.json({ error: 'Rate limit: max 3 enhancements per 10 min.' }, { status: 429 })

  // Paid users only
  const admin = createAdminClient()
  const { count: paidCount } = await admin
    .from('payments').select('id', { count: 'exact', head: true })
    .eq('user_id', user.id).eq('status', 'completed')
  if ((paidCount ?? 0) === 0)
    return NextResponse.json({ error: 'Image enhancement is available for paid users only.' }, { status: 403 })

  const { data: profile } = await admin.from('profiles').select('credits').eq('id', user.id).single()
  if (!profile || profile.credits < CREDIT_COST)
    return NextResponse.json({ error: 'Not enough credits', required: CREDIT_COST }, { status: 402 })

  let body: any
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { imageBase64, imageMediaType, stylePrompt = 'clean white studio background, professional product photography, soft even lighting' } = body
  if (typeof imageBase64 !== 'string') return NextResponse.json({ error: 'imageBase64 required' }, { status: 400 })
  if (!ALLOWED_TYPES.has(imageMediaType)) return NextResponse.json({ error: 'Unsupported image type' }, { status: 400 })
  if (imageBase64.length * 0.75 > MAX_IMAGE_BYTES) return NextResponse.json({ error: 'Image too large (max 8MB)' }, { status: 400 })

  // Optimistic lock deduct
  const { error: deductError } = await admin
    .from('profiles').update({ credits: profile.credits - CREDIT_COST })
    .eq('id', user.id).eq('credits', profile.credits)
  if (deductError) return NextResponse.json({ error: 'Credit deduction failed' }, { status: 500 })

  try {
    const { default: OpenAI } = await import('openai')
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    // Step 1: Use GPT-4o vision to describe the product precisely
    const visionRes = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [{
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${imageMediaType};base64,${imageBase64}`, detail: 'high' } },
          { type: 'text', text: 'Describe this product precisely: its type, shape, color, material, key visual features, and any text/branding visible. Be specific and factual. 2-3 sentences.' },
        ],
      }],
      max_tokens: 300,
    })
    const productDesc = visionRes.choices[0].message.content ?? 'product'

    // Step 2: Generate enhanced studio photo with DALL-E 3
    const dallePrompt = `Professional product photography: ${productDesc}. ${stylePrompt}. Shot on white/neutral background, studio lighting, commercial quality, no distractions, product centered, photorealistic, high resolution.`

    const imageRes = await client.images.generate({
      model: 'dall-e-3',
      prompt: dallePrompt.slice(0, 1000),
      n: 1,
      size: '1024x1024',
      quality: 'standard',
    })

    const imageUrl = imageRes.data?.[0]?.url
    if (!imageUrl) throw new Error('No image URL returned')

    await admin.from('generations').insert({
      user_id: user.id, platform: 'general', language: 'English',
      mode: 'enhance_image', credits_used: CREDIT_COST,
      input: { style_prompt: stylePrompt.slice(0, 200), product_desc: productDesc.slice(0, 200) },
      output: { imageUrl, productDesc, dallePrompt: dallePrompt.slice(0, 300) },
    })

    return NextResponse.json({ imageUrl, productDesc, creditsUsed: CREDIT_COST, creditsLeft: profile.credits - CREDIT_COST })

  } catch (e: any) {
    await admin.from('profiles').update({ credits: profile.credits }).eq('id', user.id).catch(() => {})
    return NextResponse.json({ error: e.message ?? 'Enhancement failed' }, { status: 500 })
  }
}
