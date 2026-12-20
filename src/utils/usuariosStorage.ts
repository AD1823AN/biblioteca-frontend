
import type { Usuario } from '../types/usuarios.types'
import { usuariosMock } from '../services/mocks/usuarios.mock'

export const CLAVE_USUARIOS = 'biblioteca_usuarios'

export const EVENTO_USUARIOS_ACTUALIZADOS =
  'biblioteca:usuarios-actualizados'

/**
 * Obtiene el padrón de usuarios guardado en el navegador.
 * Si todavía no existe, utiliza los datos de prueba.
 */
export function leerUsuarios(): Usuario[] {
  try {
    const usuariosGuardados = localStorage.getItem(CLAVE_USUARIOS)

    if (!usuariosGuardados) {
      return usuariosMock
    }

    return JSON.parse(usuariosGuardados) as Usuario[]
  } catch (error) {
    console.error('Error al leer los usuarios:', error)
    return usuariosMock
  }
}

/**
 * Guarda el padrón y notifica a los demás módulos.
 */
export function guardarUsuarios(usuarios: Usuario[]): void {
  localStorage.setItem(
    CLAVE_USUARIOS,
    JSON.stringify(usuarios),
  )

  window.dispatchEvent(
    new Event(EVENTO_USUARIOS_ACTUALIZADOS),
  )
}
