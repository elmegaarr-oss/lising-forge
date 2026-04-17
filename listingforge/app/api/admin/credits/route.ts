import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { isAdmin } from '@/lib/admin'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isAdmin(user.email))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { userId, delta } = await request.json()
  if (!userId || typeof delta !== 'number')
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('credits').eq('id', userId).single()
  const current = profile?.credits ?? 0
  const next = Math.max(0, current + delta)
  const { error } = await admin.from('profiles').update({ credits: next }).eq('id', userId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, credits: next })
}
