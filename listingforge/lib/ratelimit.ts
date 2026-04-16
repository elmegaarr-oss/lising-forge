/**
 * In-memory sliding-window rate limiter.
 * Works on Railway (persistent Node process).
 * For Vercel (serverless) — replace with Redis/Upstash.
 */

const windows = new Map<string, number[]>()

// Cleanup: remove entries older than 25h (covers both 1h and 24h windows)
if (typeof globalThis.setInterval !== 'undefined') {
  setInterval(() => {
    const cutoff = Date.now() - 25 * 60 * 60 * 1000
    for (const [key, times] of windows.entries()) {
      const fresh = times.filter(t => t > cutoff)
      if (fresh.length === 0) windows.delete(key)
      else windows.set(key, fresh)
    }
  }, 5 * 60 * 1000)
}

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const times = (windows.get(key) ?? []).filter(t => now - t < windowMs)
  if (times.length >= limit) return false
  times.push(now)
  windows.set(key, times)
  return true
}
