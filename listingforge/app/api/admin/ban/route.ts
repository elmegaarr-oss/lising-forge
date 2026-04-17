import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { isAdmin } from '@/lib/admin'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isAdmin(user.email))
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { userId, action } = await request.json()
  const validActions = ['ban', 'unban']
  if (!userId || !validActions.includes(action))
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  const admin = createAdminClient()
  const banDuration = action === 'ban' ? '876600h' : 'none'
  const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: banDuration })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
