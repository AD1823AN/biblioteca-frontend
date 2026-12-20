
import type {
  Genero,
  TipoUsuario,
} from './usuarios.types'

export type EstadoPrestamo =
  | 'Prestado'
  | 'Devuelto'
  | 'Vencido'
  | 'Cancelado'

export type EstadoFisicoPrestamo =
  | 'Bueno'
  | 'Regular'
  | 'Dañado'

export interface UsuarioPrestamo {
  id: number
  matricula: string
  nombreCompleto: string
  genero: Genero
  tipoUsuario: TipoUsuario
  carreraArea: string
}

export interface ResponsablePrestamo {
  id: number
  nombreCompleto: string
}

export interface Prestamo {
  id: number
  usuario: UsuarioPrestamo
  responsable: ResponsablePrestamo

  idMaterial?: number
  idEjemplar?: number
  codigoEjemplar?: string

  tituloMaterial: string

  fechaPrestamo: string
  fechaDevolucionEsperada: string
  fechaDevolucionReal?: string

  tipoPrestamo: string

  estadoFisicoMaterial: EstadoFisicoPrestamo
  estadoFisicoDevolucion?: EstadoFisicoPrestamo

  contadorRenovaciones?: number
  fechaUltimaRenovacion?: string

  // Autorización especial para que un visitante
  // pueda llevarse material fuera de la institución.
  salidaVisitanteAutorizada?: boolean
  responsableAutorizacionSalida?: string

  estado: EstadoPrestamo
  observaciones?: string
}
