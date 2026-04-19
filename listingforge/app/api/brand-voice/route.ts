import { createClient, createAdminClient } from '@/lib/supabase/server'
import { checkRateLimit } from '@/lib/ratelimit'
import { buildBrandVoicePrompt } from '@/lib/prompts'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { data } = await admin.from('profiles').select('brand_voice').eq('id', user.id).single()
  return NextResponse.json({ brand_voice: data?.brand_voice ?? null })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!checkRateLimit(`brandvoice:${user.id}`, 1, 30_000))
    return NextResponse.json({ error: 'Please wait 30s.' }, { status: 429 })

  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('credits, brand_voice').eq('id', user.id).single()
  if (!profile || profile.credits < 1)
    return NextResponse.json({ error: 'No credits', required: 1 }, { status: 402 })

  let body: any
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { listings } = body
  if (!Array.isArray(listings) || listings.length < 1)
    return NextResponse.json({ error: 'At least 1 listing required' }, { status: 400 })

  const { error: deductError } = await admin
    .from('profiles').update({ credits: profile.credits - 1 })
    .eq('id', user.id).eq('credits', profile.credits)
  if (deductError) return NextResponse.json({ error: 'Credit deduction failed' }, { status: 500 })

  try {
    const { default: OpenAI } = await import('openai')
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const prompt = buildBrandVoicePrompt(listings)
    const res = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.5,
      max_tokens: 1000,
    })
    const voiceData = JSON.parse(res.choices[0].message.content!)
    // Save to profile
    await admin.from('profiles').update({ brand_voice: voiceData }).eq('id', user.id)
    return NextResponse.json({ brand_voice: voiceData, credits_left: profile.credits - 1 })
  } catch (e: any) {
    await admin.from('profiles').update({ credits: profile.credits }).eq('id', user.id).catch(() => {})
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
