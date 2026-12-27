import Link from 'next/link'
import { FileSpreadsheet, ArrowRight } from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { requireRouteAccess } from '@/features/auth/services/session.service'

export default async function PlanNegociosPage() {
  await requireRouteAccess('/asesorias/plan-negocios')

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <h1 className="text-sm font-medium">Asesorías - Plan de negocios</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileSpreadsheet className="size-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold">
                Módulo de Plan de Negocios (O26M27)
              </h2>
              <p className="text-sm text-muted-foreground">
                Este módulo integrará la información base del Modelo de Negocio
                (SIME) con proyecciones financieras a 5 y 10 años, flujo de
                caja, punto de equilibrio, indicadores VAN/TIR y exportación en
                formato institucional para entidades financieras.
              </p>
            </div>
          </div>

          <div className="grid gap-3 pt-2 md:grid-cols-3">
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                1. Insumos SIME
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Pre-carga automática de propuesta de valor, mercado, costos e
                inversión inicial desde modelos aprobados.
              </p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                2. Evaluación Financiera
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Proyección a 5–10 años, flujo de caja proyectado, punto de
                equilibrio y métricas de rentabilidad (VAN / TIR).
              </p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                3. Formato Bancario GAD
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Exportación estandarizada en PDF y Word (.docx) con el membrete
                institucional de la Municipalidad de Ibarra.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/asesorias/modelo-negocio">
                Ir a Modelos de Negocio (SIME)
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
