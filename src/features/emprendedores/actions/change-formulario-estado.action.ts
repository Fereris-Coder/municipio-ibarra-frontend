'use server'

import { revalidatePath } from 'next/cache'
import { entrepeneurFormService } from '@/features/registro-emprendedor/services/entrepreneur-form.service'
import { canApproveOrReject } from '@/features/auth/permissions'
import { requireSession } from '@/features/auth/services/session.service'

export async function changeFormularioEstadoAction(
  formularioId: number,
  idEstadoEmprendedor: number
) {
  const session = await requireSession()
  if (!canApproveOrReject(session.usuario)) {
    throw new Error('No tienes permisos para aprobar o rechazar formularios.')
  }
  await entrepeneurFormService.updateReferenciaGeneral(
    formularioId,
    { id_estado_emprendedor: idEstadoEmprendedor },
    session.token
  )
  revalidatePath('/emprendedores')
}
