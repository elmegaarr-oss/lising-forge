/**
 * In-memory sliding-window rate limiter.
 * Works well on Railway (persistent Node process).
 * For Vercel (serverless) you would need Redis/Upstash instead.
 */

const windows = new Map<string, number[]>()

// Cleanup stale entries every 5 minutes to prevent memory leaks
if (typeof globalThis.setInterval !== 'undefined') {
  setInterval(() => {
    const cutoff = Date.now() - 60 * 60 * 1000 // drop anything older than 1h
    for (const [key, times] of windows.entries()) {
      const fresh = times.filter(t => t > cutoff)
      if (fresh.length === 0) windows.delete(key)
      else windows.set(key, fresh)
    }
  }, 5 * 60 * 1000)
}

/**
 * Returns true when the request is allowed, false when rate-limited.
 * @param key      Unique key, e.g. `gen:${userId}` or `pay:${ip}`
 * @param limit    Max requests allowed in the window
 * @param windowMs Window size in milliseconds
 */
export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const times = (windows.get(key) ?? []).filter(t => now - t < windowMs)
  if (times.length >= limit) return false
  times.push(now)
  windows.set(key, times)
  return true
}
