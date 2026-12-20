
import type { Notificacion } from '../types/notificaciones.types'

const CLAVE_NOTIFICACIONES = 'biblioteca_notificaciones'
const CLAVE_SONIDO = 'biblioteca_notificaciones_sonido'

export function obtenerNotificaciones(): Notificacion[] {
  try {
    const datos = localStorage.getItem(CLAVE_NOTIFICACIONES)

    if (!datos) return []

    const notificaciones = JSON.parse(datos)

    return Array.isArray(notificaciones)
      ? notificaciones
      : []
  } catch (error) {
    console.error(
      'Error al leer las notificaciones:',
      error,
    )

    return []
  }
}

export function guardarNotificaciones(
  notificaciones: Notificacion[],
): void {
  try {
    localStorage.setItem(
      CLAVE_NOTIFICACIONES,
      JSON.stringify(notificaciones),
    )
  } catch (error) {
    console.error(
      'Error al guardar las notificaciones:',
      error,
    )
  }
}

export function obtenerPreferenciaSonido(): boolean {
  try {
    return localStorage.getItem(CLAVE_SONIDO) !== 'false'
  } catch (error) {
    console.error(
      'Error al consultar la preferencia de sonido:',
      error,
    )

    return true
  }
}

export function guardarPreferenciaSonido(
  activado: boolean,
): void {
  try {
    localStorage.setItem(
      CLAVE_SONIDO,
      String(activado),
    )
  } catch (error) {
    console.error(
      'Error al guardar la preferencia de sonido:',
      error,
    )
  }
}
