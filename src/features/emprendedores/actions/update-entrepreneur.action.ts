'use server'

import { revalidatePath } from 'next/cache'
import { entrepreneurService } from '@/features/registro-emprendedor/services/entrepreneur.service'
import { canWriteRecords } from '@/features/auth/permissions'
import {
  requireSession,
  withSessionRedirect,
} from '@/features/auth/services/session.service'
import type { EmprendedorCreateDTO } from '@/types/entrepreneur.type'

export async function updateEntrepreneurAction(
  id: number,
  payload: EmprendedorCreateDTO
) {
  const session = await requireSession()
  if (!canWriteRecords(session.usuario)) {
    throw new Error('No tienes permisos para editar emprendedores.')
  }
  await withSessionRedirect(() =>
    entrepreneurService.update(id, payload, session.token)
  )
  revalidatePath('/emprendedores')
  revalidatePath(`/emprendedores/${id}/editar`)
}
