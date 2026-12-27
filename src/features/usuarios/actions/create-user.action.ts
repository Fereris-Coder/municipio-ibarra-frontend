'use server'

import { revalidatePath } from 'next/cache'

import { requireAdmin } from '@/features/auth/services/session.service'
import { userService } from '@/features/usuarios/services/user.service'
import { perfilService } from '@/features/usuarios/services/perfil.service'

export interface CreateUserWithRoleInput {
  cuenta: string
  correo: string
  contrasena: string
  nombres: string
  apellidos: string
  idRol: number
  fechaVigenciaDesde: string
  fechaVigenciaHasta: string | null
  activo: boolean
  cargo?: string | null
}

export type CreateUserWithRoleResult =
  | {
      success: true
      message: string
      userId: number
    }
  | {
      success: false
      message: string
      userId?: number
    }

export async function createUserWithRoleAction(
  input: CreateUserWithRoleInput
): Promise<CreateUserWithRoleResult> {
  try {
    const session = await requireAdmin()

    const cuenta = input.cuenta.trim()
    const correo = input.correo.trim().toLowerCase()
    const nombres = input.nombres.trim()
    const apellidos = input.apellidos.trim()

    if (!cuenta || !correo || !input.contrasena || !nombres || !apellidos) {
      return {
        success: false,
        message: 'Completa todos los campos obligatorios.',
      }
    }

    if (!Number.isInteger(input.idRol) || input.idRol <= 0) {
      return {
        success: false,
        message: 'Selecciona un rol válido.',
      }
    }

    const userResponse = await userService.create(
      {
        cuenta,
        correo,
        contrasena: input.contrasena,
        id_rol: input.idRol,
        fecha_vigencia_desde: input.fechaVigenciaDesde,
        fecha_vigencia_hasta: input.fechaVigenciaHasta || null,
        nombres,
        apellidos,
        requiere_cambio_pass: true,
        activo: input.activo,
      },
      session.token
    )

    const createdUser = userResponse.data

    if (!createdUser?.id) {
      return {
        success: false,
        message:
          'El usuario fue enviado al servidor, pero la API no devolvió su identificador.',
      }
    }

    revalidatePath('/usuarios')

    // Crear el perfil del usuario para que nunca quede sin fila en
    // perfilusuario. No bloquea el éxito si el backend lo rechaza.
    const perfilResult = await Promise.allSettled([
      perfilService.create(
        {
          id_usuario: createdUser.id,
          dependencia: 'Unidad de Desarrollo Económico',
          cargo: input.cargo?.trim() || null,
          idioma: 'es-EC',
          zona_horaria: 'America/Guayaquil',
        },
        session.token
      ),
    ])
    if (perfilResult[0].status === 'rejected') {
      console.error(
        `El usuario USR-${createdUser.id} fue creado, pero no se pudo crear su perfil`,
        perfilResult[0].reason
      )
    }

    return {
      success: true,
      userId: createdUser.id,
      message: 'Usuario y rol creados correctamente.',
    }
  } catch (error) {
    console.error('No se pudo crear el usuario', error)

    return {
      success: false,
      message: getErrorMessage(error),
    }
  }
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'No se pudo crear el usuario. Revisa los datos e intenta nuevamente.'
}
