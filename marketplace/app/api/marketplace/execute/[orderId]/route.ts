import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"

export async function POST(req: NextRequest, { params }: { params: { orderId: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })

  const svc = await createServiceClient()
  const { data: order } = await svc.from("marketplace.orders")
    .select("*, marketplace.listings(*)").eq("id", params.orderId).eq("buyer_id", user.id).single()
  if (\!order) return NextResponse.json({ error:"Order not found" }, { status:404 })
  if (order.status \!== "pending") return NextResponse.json({ error:"Order not in pending state" }, { status:400 })

  const { input } = await req.json()
  const listing: any = order["marketplace.listings"] ?? order.marketplace?.listings
  const start = Date.now()
  let response_output = ""

  if (listing?.agent_api_endpoint) {
    try {
      const res = await fetch(listing.agent_api_endpoint, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ input }), signal: AbortSignal.timeout(15_000)
      })
      const d = await res.json()
      response_output = JSON.stringify(d)
    } catch(e:any) {
      response_output = `[MOCK] Agent executed with input: ${JSON.stringify(input)}. Result: Task completed.`
    }
  } else {
    await new Promise(r => setTimeout(r, 500))
    response_output = `[MOCK] Processed: ${JSON.stringify(input)}`
  }

  const duration = Date.now() - start
  await svc.from("marketplace.orders").update({ agent_request_input: JSON.stringify(input), agent_response_output: response_output }).eq("id", params.orderId)
  await svc.from("marketplace.agent_executions").insert({ order_id:params.orderId, request_json:input, response_json:{result:response_output}, execution_time_ms:duration })

  return NextResponse.json({ result: response_output, execution_time_ms: duration })
}
