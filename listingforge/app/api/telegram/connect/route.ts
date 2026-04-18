import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const token  = randomBytes(12).toString('hex')
  const expiry = new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 min

  const admin = createAdminClient()
  await admin.from('profiles').update({
    telegram_token: token,
    telegram_token_exp: expiry,
  }).eq('id', user.id)

  return NextResponse.json({ token, expires_at: expiry })
}
