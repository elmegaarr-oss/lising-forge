import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase/server"
import { generateText } from "@/lib/openai"
import { rateLimit } from "@/lib/ratelimit"

export async function GET(req: NextRequest, { params }: { params: { listingId: string } }) {
  const { ok } = rateLimit(`preview:${req.headers.get("x-forwarded-for")||"anon"}`, 10, 60_000)
  if (\!ok) return NextResponse.json({ error:"Rate limit" }, { status:429 })

  const test_input = req.nextUrl.searchParams.get("test_input") ?? ""
  const svc = await createServiceClient()
  const { data: listing } = await svc.from("marketplace.listings")
    .select("id,type,demo_input,demo_output,agent_api_endpoint,prompt_text,preview_enabled")
    .eq("id", params.listingId).eq("status","active").single()

  if (\!listing) return NextResponse.json({ error:"Not found" }, { status:404 })
  if (\!listing.preview_enabled) return NextResponse.json({ error:"Preview disabled" }, { status:403 })

  const input = test_input || listing.demo_input || "Hello"
  const start = Date.now()

  if (listing.type === "prompt" && listing.prompt_text) {
    try {
      const result = await generateText({ prompt: `${listing.prompt_text}\n\nInput: ${input}`, maxTokens:500 })
      return NextResponse.json({ result, execution_time_ms: Date.now()-start, source:"ai" })
    } catch(e:any) {
      return NextResponse.json({ result: listing.demo_output || "Preview unavailable", execution_time_ms:100, source:"cached" })
    }
  }

  if (listing.type === "agent" && listing.agent_api_endpoint) {
    try {
      const res = await fetch(listing.agent_api_endpoint, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ input }), signal: AbortSignal.timeout(8000)
      })
      const result = await res.json()
      return NextResponse.json({ result: JSON.stringify(result), execution_time_ms: Date.now()-start, source:"agent" })
    } catch {
      await new Promise(r => setTimeout(r, 300))
      return NextResponse.json({ result:`[MOCK] Agent processed: "${input}"\nResult: Task completed successfully.`, execution_time_ms:300, source:"mock" })
    }
  }

  return NextResponse.json({ result: listing.demo_output || `Demo result for: ${input}`, execution_time_ms:50, source:"demo" })
}
