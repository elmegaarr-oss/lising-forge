import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { generateListing } from '@/lib/openai'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()

  // check credits
  const { data: profile } = await admin
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single()

  if (!profile || profile.credits < 1) {
    return NextResponse.json({ error: 'No credits' }, { status: 402 })
  }

  const { platform, language, input } = await request.json()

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
