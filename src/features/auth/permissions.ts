import type { AuthUser, RoleCode } from './types/auth.type'

const ROLE_ROUTE_PREFIXES: Record<RoleCode, readonly string[]> = {
  ADMIN: [
    '/inicio',
    '/emprendedores',
    '/emprendimientos',
    '/reportes',
    '/usuarios',
    '/formularios',
    '/asesorias',
    '/registro',
    '/api/reportes',
  ],
  SUPERVISOR: [
    '/inicio',
    '/emprendedores',
    '/emprendimientos',
    '/reportes',
    '/formularios',
    '/asesorias',
    '/registro',
    '/api/reportes',
  ],
  PASANTE: [
    '/inicio',
    '/emprendedores',
    '/formularios',
    '/asesorias',
    '/registro',
  ],
  LECTOR: ['/inicio', '/emprendedores', '/reportes', '/api/reportes'],
}

export function isAdminUser(user?: Pick<AuthUser, 'rol'> | null): boolean {
  return Boolean(user?.rol?.es_admin || user?.rol?.codigo === 'ADMIN')
}

export function getUserRoleCode(
  user?: Pick<AuthUser, 'rol'> | null
): RoleCode | null {
  return user?.rol?.codigo ?? null
}

function matchesRoutePrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function canAccessRoute(
  user: Pick<AuthUser, 'rol'> | null | undefined,
  pathname: string
): boolean {
  if (isAdminUser(user)) return true

  const roleCode = getUserRoleCode(user)
  if (!roleCode) {
    return matchesRoutePrefix(pathname, '/inicio')
  }

  const allowedPrefixes = ROLE_ROUTE_PREFIXES[roleCode] ?? ['/inicio']
  return allowedPrefixes.some((prefix) => matchesRoutePrefix(pathname, prefix))
}

function resolveRoleCode(
  userOrRole?: Pick<AuthUser, 'rol'> | RoleCode | null
): RoleCode | null {
  if (!userOrRole) return null
  if (typeof userOrRole === 'string') return userOrRole
  if (isAdminUser(userOrRole)) return 'ADMIN'
  return userOrRole.rol?.codigo ?? null
}

export function canApproveOrReject(
  userOrRole?: Pick<AuthUser, 'rol'> | RoleCode | null
): boolean {
  const code = resolveRoleCode(userOrRole)
  return code === 'ADMIN' || code === 'SUPERVISOR'
}

export function canDeleteRecords(
  userOrRole?: Pick<AuthUser, 'rol'> | RoleCode | null
): boolean {
  const code = resolveRoleCode(userOrRole)
  return code === 'ADMIN' || code === 'SUPERVISOR'
}

export function canWriteRecords(
  userOrRole?: Pick<AuthUser, 'rol'> | RoleCode | null
): boolean {
  const code = resolveRoleCode(userOrRole)
  return code === 'ADMIN' || code === 'SUPERVISOR' || code === 'PASANTE'
}
