import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const accessToken = request.cookies.get('sb-access-token')?.value
  const pathname = request.nextUrl.pathname

  // Public routes
  if (pathname.startsWith('/login')) {
    // Don't redirect if already logged in - let the login page handle the redirect based on role
    return NextResponse.next()
  }

  // Protected routes - require authentication
  if (!accessToken) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
