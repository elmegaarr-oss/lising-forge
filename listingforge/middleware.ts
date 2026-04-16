import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cs: any) => cs.forEach(({ name, value, options }: any) => {
          request.cookies.set(name, value)
          response.cookies.set(name, value, options)
        })
      }
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  // Logged-in users: redirect away from landing/auth pages to dashboard
  const guestOnlyPages = ['/', '/login', '/register']
  if (user && guestOnlyPages.includes(pathname)) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Logged-out users: redirect away from protected app pages to login
  const protectedPrefixes = ['/dashboard', '/generate', '/history']
  if (!user && protectedPrefixes.some(p => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: ['/', '/login', '/register', '/dashboard/:path*', '/generate/:path*', '/history/:path*']
}
