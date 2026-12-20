
import type { DashboardMetric } from '../types/dashboard.types'
import type { Libro } from '../types/libros.types'
import type { Usuario } from '../types/usuarios.types'
import type { Prestamo } from '../types/prestamos.types'
import type { Acceso } from '../types/accesos.types'

import { dashboardMetrics } from './mocks/dashboard.mock'

const STORAGE_KEYS = {
  libros: 'biblioteca_libros',
  usuarios: 'biblioteca_usuarios',
  prestamos: 'biblioteca_prestamos',
  accesos: 'biblioteca_accesos',
}

function leerStorage<T>(clave: string): T[] {
  try {
    const contenido = localStorage.getItem(clave)

    if (!contenido) return []

    const datos: unknown = JSON.parse(contenido)

    return Array.isArray(datos) ? datos as T[] : []
  } catch {
    console.error(`No se pudieron leer los datos de ${clave}`)
    return []
  }
}

function obtenerFechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function convertirFecha(fecha?: string): Date | null {
  if (!fecha) return null

  // Formato ISO: 2026-12-10T10:30:00
  if (fecha.includes('T')) {
    const resultado = new Date(fecha)
    return Number.isNaN(resultado.getTime()) ? null : resultado
  }

  // Formato YYYY-MM-DD
  const iso = fecha.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (iso) {
    return new Date(
      Number(iso[1]),
      Number(iso[2]) - 1,
      Number(iso[3]),
    )
  }

  // Formato DD/MM/YYYY
  const tradicional = fecha.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)

  if (tradicional) {
    return new Date(
      Number(tradicional[3]),
      Number(tradicional[2]) - 1,
      Number(tradicional[1]),
    )
  }

  return null
}

export function obtenerMetricasDashboard(): DashboardMetric[] {
  const libros = leerStorage<Libro>(STORAGE_KEYS.libros)
  const usuarios = leerStorage<Usuario>(STORAGE_KEYS.usuarios)
  const prestamos = leerStorage<Prestamo>(STORAGE_KEYS.prestamos)
  const accesos = leerStorage<Acceso>(STORAGE_KEYS.accesos)

  const hoy = obtenerFechaLocal(new Date())

  // Total de ejemplares disponibles en todos los materiales.
  const ejemplaresDisponibles = libros.reduce((total, libro) => {
    const disponibles = (libro.ejemplares ?? []).filter(
      ejemplar => ejemplar.estado === 'Disponible',
    ).length

    return total + disponibles
  }, 0)

  // Préstamos que todavía no han sido devueltos.
  const prestamosActivos = prestamos.filter(
    prestamo => prestamo.estado === 'Prestado',
  ).length

  // Préstamos pendientes cuya fecha de devolución ya pasó.
  const prestamosVencidos = prestamos.filter(prestamo => {
    if (prestamo.estado === 'Vencido') return true

    if (prestamo.estado !== 'Prestado') return false

    const fechaEsperada = convertirFecha(
      prestamo.fechaDevolucionEsperada,
    )

    return fechaEsperada !== null &&
      obtenerFechaLocal(fechaEsperada) < hoy
  }).length

  // Entradas registradas durante el día actual.
  const accesosHoy = accesos.filter(acceso => {
    if (acceso.movimiento !== 'Entrada') return false

    const fecha = convertirFecha(
      acceso.fechaHora ?? acceso.fecha,
    )

    return fecha !== null &&
      obtenerFechaLocal(fecha) === hoy
  }).length

  const valores: Record<string, number> = {
    books: libros.length,
    copies: ejemplaresDisponibles,
    loans: prestamosActivos,
    overdue: prestamosVencidos,
    users: usuarios.length,
    access: accesosHoy,
  }

  return dashboardMetrics.map(metric => ({
    ...metric,
    value: String(valores[metric.id] ?? 0),
  }))
}
