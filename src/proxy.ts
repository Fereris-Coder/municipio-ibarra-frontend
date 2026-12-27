import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SESSION_COOKIE } from '@/features/auth/constants'
import { canAccessRoute } from '@/features/auth/permissions'
import type { AuthUser } from '@/features/auth/types/auth.type'

const PUBLIC_ROUTES = new Set(['/', '/iniciar-sesion', '/registro'])

interface ParsedSession {
  usuario?: AuthUser
}

function parseSessionCookie(
  sessionCookie: string | undefined
): ParsedSession | null {
  if (!sessionCookie) return null
  try {
    const parsed = JSON.parse(sessionCookie) as ParsedSession
    if (!parsed || typeof parsed !== 'object' || !parsed.usuario) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionCookie = request.cookies.get(SESSION_COOKIE)?.value
  const hasSessionCookie = Boolean(sessionCookie)
  const parsedSession = parseSessionCookie(sessionCookie)
  const isPublicRoute = PUBLIC_ROUTES.has(pathname)
  const isApiRoute = pathname.startsWith('/api/')

  // Cookie corrupta o sesión con rol vencido: limpiar cookie para evitar loops.
  if (
    hasSessionCookie &&
    (!parsedSession || isSessionRoleExpired(parsedSession))
  ) {
    if (isApiRoute) {
      const response = NextResponse.json(
        { msg: 'Sesión inválida o expirada.' },
        { status: 401 }
      )
      response.cookies.delete(SESSION_COOKIE)
      return response
    }
    const response = NextResponse.redirect(
      new URL('/iniciar-sesion', request.url)
    )
    response.cookies.delete(SESSION_COOKIE)
    return response
  }

  const hasValidSession = Boolean(parsedSession)

  if (!hasValidSession && !isPublicRoute) {
    if (isApiRoute) {
      return NextResponse.json(
        { msg: 'No hay una sesión activa.' },
        { status: 401 }
      )
    }
    return NextResponse.redirect(new URL('/iniciar-sesion', request.url))
  }

  if (hasValidSession && pathname === '/iniciar-sesion') {
    return NextResponse.redirect(new URL('/inicio', request.url))
  }

  if (
    hasValidSession &&
    !isPublicRoute &&
    !canAccessRoute(parsedSession?.usuario, pathname)
  ) {
    if (isApiRoute) {
      return NextResponse.json(
        { msg: 'No tienes permisos para acceder a este recurso.' },
        { status: 403 }
      )
    }
    if (pathname !== '/inicio') {
      return NextResponse.redirect(new URL('/inicio', request.url))
    }
  }

  return NextResponse.next()
}

function isSessionRoleExpired(session: ParsedSession | null): boolean {
  if (!session?.usuario?.rol) return false
  const venceEl = session.usuario.rolVenceEl
  if (!venceEl) return false
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  return venceEl.slice(0, 10) < `${yyyy}-${mm}-${dd}`
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|images|favicon.ico).*)'],
}
