'use server'

import { revalidatePath } from 'next/cache'
import { entrepreneurService } from '@/features/registro-emprendedor/services/entrepreneur.service'
import { canDeleteRecords } from '@/features/auth/permissions'
import {
  requireSession,
  withSessionRedirect,
} from '@/features/auth/services/session.service'

export async function deleteEntrepreneurAction(id: number) {
  const session = await requireSession()
  if (!canDeleteRecords(session.usuario)) {
    throw new Error('No tienes permisos para eliminar emprendedores.')
  }
  await withSessionRedirect(() => entrepreneurService.remove(id, session.token))
  revalidatePath('/emprendedores')
}
