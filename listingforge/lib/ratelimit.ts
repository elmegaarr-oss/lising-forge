/**
 * In-memory sliding-window rate limiter.
 * Works on Railway (persistent Node process).
 */
const windows = new Map<string, number[]>()

setInterval(() => {
  const cutoff = Date.now() - 25 * 60 * 60 * 1000
  for (const [key, times] of windows.entries()) {
    const fresh = times.filter(t => t > cutoff)
    if (fresh.length === 0) windows.delete(key)
    else windows.set(key, fresh)
  }
}, 5 * 60 * 1000)

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now   = Date.now()
  const times = (windows.get(key) ?? []).filter(t => now - t < windowMs)
  if (times.length >= limit) return false
  times.push(now)
  windows.set(key, times)
  return true
}

/** Returns seconds until the oldest entry in the window expires (i.e. when user can retry) */
export function retryAfterSeconds(key: string, windowMs: number): number {
  const times = windows.get(key)
  if (!times || times.length === 0) return 0
  const oldest = Math.min(...times)
  return Math.max(0, Math.ceil((oldest + windowMs - Date.now()) / 1000))
}
