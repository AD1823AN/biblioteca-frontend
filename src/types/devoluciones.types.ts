import type { EstadoFisicoPrestamo } from './prestamos.types'

export interface Devolucion {
  id: number
  idPrestamo: number

  nombreUsuario: string
  matricula: string
  carreraArea: string

  tituloMaterial: string
  responsable: string

  fechaDevolucion: string
  estadoFisicoDevolucion: EstadoFisicoPrestamo

  renovacionesRealizadas: number

  observaciones?: string
}

export interface Renovacion {
  id: number
  idPrestamo: number

  nombreUsuario: string
  matricula: string

  tituloMaterial: string
  responsable: string

  fechaRenovacion: string
  fechaAnteriorDevolucion: string
  nuevaFechaDevolucion: string

  numeroRenovacion: number

  observaciones?: string
}