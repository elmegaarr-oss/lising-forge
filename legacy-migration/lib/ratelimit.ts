const store = new Map<string, { count: number; reset: number }>()

export function rateLimit(key: string, max = 20, windowMs = 60_000): boolean {
  const now  = Date.now()
  const entry = store.get(key)
  if (\!entry || entry.reset < now) {
    store.set(key, { count: 1, reset: now + windowMs })
    return true
  }
  if (entry.count >= max) return false
  entry.count++
  return true
}
