import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"

const PUBLIC_PATHS = ["/login", "/register"]
const PUBLIC_API   = [
  "/api/payments/nowpayments-webhook",
]

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (PUBLIC_PATHS.some(p => pathname.startsWith(p))) return NextResponse.next()
  if (PUBLIC_API.some(p  => pathname.startsWith(p ))) return NextResponse.next()
  if (\!pathname.startsWith("/dashboard") && \!pathname.startsWith("/api")) return NextResponse.next()

  const res       = NextResponse.next()
  const supabase  = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL\!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY\!,
    {
      cookies: {
        get(name: string) { return req.cookies.get(name)?.value },
        set(name: string, value: string, opts: any) { res.cookies.set({ name, value, ...opts }) },
        remove(name: string, opts: any) { res.cookies.set({ name, value: "", ...opts }) },
      },
    }
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.redirect(new URL("/login", req.url))
  return res
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
}
