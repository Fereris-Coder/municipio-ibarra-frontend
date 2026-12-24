'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Briefcase,
  ChevronDown,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  Megaphone,
  LogOut,
  Store,
  UserCog,
  Users,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { logoutAction } from '@/features/auth/actions/auth.actions'
import { canAccessRoute } from '@/features/auth/permissions'
import type { AuthUser } from '@/features/auth/types/auth.type'

const NAV_ITEMS = [
  {
    label: 'Principal',
    items: [
      { title: 'Inicio', url: '/inicio', icon: LayoutDashboard },
      { title: 'Emprendedores', url: '/emprendedores', icon: Users },
      { title: 'Emprendimientos', url: '/emprendimientos', icon: Store },
      { title: 'Reportes', url: '/reportes', icon: ClipboardList },
      { title: 'Usuarios', url: '/usuarios', icon: UserCog },
    ],
  },
  {
    label: 'Formularios',
    items: [
      {
        title: 'Ref. Generales',
        url: '/formularios/referencia',
        icon: FileText,
      },
      {
        title: 'Asistencia Técnica',
        url: '/formularios/asistencia',
        icon: ClipboardList,
      },
    ],
  },
  {
    label: 'Asesorías',
    items: [
      {
        title: 'Modelo de negocio',
        url: '/asesorias/modelo-negocio',
        icon: Briefcase,
      },
      {
        title: 'Plan de negocios',
        url: '/asesorias/plan-negocios',
        icon: FileSpreadsheet,
      },
      {
        title: 'Modelo de marketing',
        url: '/asesorias/modelo-marketing',
        icon: Megaphone,
      },
    ],
  },
]

interface AppSidebarProps {
  user?: AuthUser
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const visibleGroups = NAV_ITEMS.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccessRoute(user, item.url)),
  })).filter((group) => group.items.length > 0)

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Principal: true,
    Formularios: true,
    Asesorías: true,
  })

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }))
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/inicio" onClick={() => isMobile && setOpenMobile(false)}>
                <img
                  className="flex size-8 shrink-0 items-center justify-center"
                  src="/images/escudo-ibarra.png"
                  alt="Logo Municipio de Ibarra"
                  width="100"
                  height="100"
                />

                <div className="flex flex-col gap-0.5 leading-none min-w-0">
                  <span className="text-xs font-semibold whitespace-normal">
                    Municipalidad Ibarra
                  </span>
                  <span className="text-xs text-muted-foreground whitespace-normal">
                    Emprendedores
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-2 px-1 py-2">
        {visibleGroups.map((group) => {
          const isOpen = openGroups[group.label] ?? true
          return (
            <SidebarGroup
              key={group.label}
              className="rounded-lg border border-sidebar-border/60 bg-sidebar-accent/20 p-1.5"
            >
              <SidebarGroupLabel asChild>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.label)}
                  className="flex w-full items-center justify-between px-2 py-1.5 text-xs font-semibold tracking-wide text-sidebar-foreground/80 hover:text-sidebar-foreground"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-0' : '-rotate-90'
                    }`}
                  />
                </button>
              </SidebarGroupLabel>
              {isOpen && (
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.title} className="mt-0.5">
                        <SidebarMenuButton
                          asChild
                          isActive={
                            pathname === item.url ||
                            pathname.startsWith(`${item.url}/`)
                          }
                          tooltip={item.title}
                          className="h-auto min-h-9 py-1.5"
                        >
                          <Link
                            href={item.url}
                            onClick={() => isMobile && setOpenMobile(false)}
                          >
                            <item.icon className="shrink-0" />
                            <span className="whitespace-normal leading-snug">
                              {item.title}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          )
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/60 pt-2">
        {user && (
          <SidebarMenu>
            <SidebarMenuItem
              className="px-2 text-xs text-muted-foreground whitespace-normal break-words leading-snug"
              title={`Sesión: ${user.nombres}${user.rol ? ` (${user.rol.nombre})` : ''}`}
            >
              Sesión: {user.nombres}
            </SidebarMenuItem>
            {user.rol && (
              <SidebarMenuItem className="px-2 text-[11px] font-medium text-primary/80 whitespace-normal break-words">
                Rol: {user.rol.nombre}
              </SidebarMenuItem>
            )}
            <SidebarMenuItem>
              <form action={logoutAction}>
                <SidebarMenuButton type="submit" tooltip="Cerrar sesión">
                  <LogOut />
                  <span>Cerrar sesión</span>
                </SidebarMenuButton>
              </form>
            </SidebarMenuItem>
          </SidebarMenu>
        )}

        <div className="px-2 py-1 text-[10px] text-muted-foreground/70 leading-tight truncate">
          © 2026 Municipalidad de Ibarra
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
