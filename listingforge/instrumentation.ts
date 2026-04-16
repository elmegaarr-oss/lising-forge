/**
 * Next.js Instrumentation — runs once on server startup (Node.js runtime only).
 * Heartbeat logger: logs every N seconds that the server is alive.
 *
 * Control via env vars:
 *   HEARTBEAT=true          — enable (default: disabled)
 *   HEARTBEAT_INTERVAL=5000 — interval in ms (default: 5000)
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.HEARTBEAT !== 'true') return

  const interval = parseInt(process.env.HEARTBEAT_INTERVAL ?? '5000', 10)
  const startedAt = Date.now()

  console.log(`[heartbeat] started — interval ${interval}ms`)

  setInterval(() => {
    const uptimeSec = Math.floor((Date.now() - startedAt) / 1000)
    const mem = process.memoryUsage()
    const heapMb = (mem.heapUsed / 1024 / 1024).toFixed(1)
    const rssMb  = (mem.rss      / 1024 / 1024).toFixed(1)
    console.log(
      `[heartbeat] alive | uptime ${uptimeSec}s | heap ${heapMb}MB | rss ${rssMb}MB`
    )
  }, interval)
}
