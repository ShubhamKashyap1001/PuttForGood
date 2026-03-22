import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Pages that require active subscription
const SUBSCRIPTION_REQUIRED = [
  '/dashboard/scores',
  '/dashboard/draws',
  '/dashboard/winnings',
  '/dashboard/charity',
]

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  // Not logged in → login
  if ((path.startsWith('/dashboard') || path.startsWith('/admin')) && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, subscription_status')
      .eq('id', user.id)
      .single()

    const role   = profile?.role || 'subscriber'
    const subStatus = profile?.subscription_status || 'inactive'

    // Role-based routing
    if (path.startsWith('/admin') && role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    if (path.startsWith('/dashboard') && role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url))
    }

    // PRD Section 04: Feature lock for non-subscribers
    // Scores, draws, winnings require active subscription
    const needsSub = SUBSCRIPTION_REQUIRED.some(p => path.startsWith(p))
    if (needsSub && subStatus !== 'active') {
      return NextResponse.redirect(
        new URL('/dashboard?locked=true&require=subscription', request.url)
      )
    }
  }

  return response
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*'],
}
