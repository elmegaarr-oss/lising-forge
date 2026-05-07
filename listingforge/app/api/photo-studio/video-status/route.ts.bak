import { createClient } from '@/lib/supabase/server'
import { NextResponse }  from 'next/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

  if (!process.env.REPLICATE_API_TOKEN) {
    return NextResponse.json({ error: 'REPLICATE_API_TOKEN not configured' }, { status: 503 })
  }

  try {
    const res = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: { 'Authorization': `Bearer ${process.env.REPLICATE_API_TOKEN}` },
    })

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json({ error: data.detail || 'Status check failed' }, { status: 500 })
    }

    // Normalize status
    const status: 'starting' | 'processing' | 'succeeded' | 'failed' =
      ['starting', 'processing', 'succeeded', 'failed'].includes(data.status)
        ? data.status
        : 'processing'

    const videoUrl: string | null =
      status === 'succeeded' && Array.isArray(data.output) && data.output[0]
        ? data.output[0]
        : null

    return NextResponse.json({
      status,
      videoUrl,
      error: data.error ?? null,
      logs:  data.logs  ?? null,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Status check failed' }, { status: 500 })
  }
}
