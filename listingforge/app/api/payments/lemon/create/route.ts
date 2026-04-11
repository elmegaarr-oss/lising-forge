import { createClient, createAdminClient } from '@/lib/supabase/server'
import { createCheckout, CREDIT_PACKAGES } from '@/lib/lemonsqueezy'
import { checkRateLimit } from '@/lib/ratelimit'
import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // 5 checkout attempts per 10 minutes per user
  if (!checkRateLimit(`lemon_create:${user.id}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait before trying again.' }, { status: 429 })
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { packageId } = body
  if (typeof packageId !== 'string') {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const pkg = CREDIT_PACKAGES.find(p => p.id === packageId)
  if (!pkg) return NextResponse.json({ error: 'Invalid package' }, { status: 400 })

  const orderId = randomUUID()
  const admin = createAdminClient()

  await admin.from('payments').insert({
    id: orderId,
    user_id: user.id,
    credits: pkg.credits,
    amount_usd: pkg.price,
    package_id: packageId,
    status: 'pending',
    provider: 'lemonsqueezy',
  })

  try {
    const checkoutUrl = await createCheckout(packageId, orderId, user.id)
    return NextResponse.json({ checkout_url: checkoutUrl })
  } catch (e: any) {
    // Clean up the pending record if checkout creation failed
    await admin.from('payments').delete().eq('id', orderId)
    console.error('LemonSqueezy checkout failed:', e.message)
    return NextResponse.json({ error: 'Failed to create checkout. Please try again.' }, { status: 500 })
  }
}
