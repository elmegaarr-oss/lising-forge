import { createServerClient as _create, createClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export function createServerClient() {
  const c = cookies()
  return _create(
    process.env.NEXT_PUBLIC_SUPABASE_URL\!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY\!,
    {
      cookies: {
        get(name: string) { return c.get(name)?.value },
        set(name: string, value: string, opts: any) {
          try { c.set({ name, value, ...opts }) } catch {}
        },
        remove(name: string, opts: any) {
          try { c.set({ name, value: "", ...opts }) } catch {}
        },
      },
    }
  )
}

export function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL\!,
    process.env.SUPABASE_SERVICE_ROLE_KEY\!,
    { auth: { persistSession: false } }
  )
}
