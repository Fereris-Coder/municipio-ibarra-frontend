'use server'

import { revalidatePath } from 'next/cache'
import { entrepeneurFormService } from '@/features/registro-emprendedor/services/entrepreneur-form.service'
import { canAccessRoute, canWriteRecords } from '@/features/auth/permissions'
import {
  requireSession,
  withSessionRedirect,
} from '@/features/auth/services/session.service'
import type { FormularioReferenciaGeneralUpdateDTO } from '@/types/form.type'

export async function updateEmprendimientoAction(
  id: number,
  payload: FormularioReferenciaGeneralUpdateDTO
) {
  const session = await requireSession()
  if (
    !canAccessRoute(session.usuario, '/emprendimientos') ||
    !canWriteRecords(session.usuario)
  ) {
    throw new Error('No tienes permisos para actualizar emprendimientos.')
  }
  await withSessionRedirect(() =>
    entrepeneurFormService.updateReferenciaGeneral(id, payload, session.token)
  )
  revalidatePath('/emprendimientos')
  revalidatePath('/emprendedores')
  revalidatePath('/formularios/referencia')
}
