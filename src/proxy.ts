import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.SESSION_SECRET!)

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname
  // Prefix match: /dashboard now has brand, accounts and history sub-routes.
  const isProtected = path === '/dashboard' || path.startsWith('/dashboard/')
  const isPublicAuth = ['/login', '/register'].includes(path)

  const token = req.cookies.get('session')?.value

  let isAuthenticated = false
  if (token) {
    try {
      await jwtVerify(token, secret)
      isAuthenticated = true
    } catch {}
  }

  if (isProtected && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  if (isPublicAuth && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
