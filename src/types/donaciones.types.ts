
import type { TipoMaterial } from './libros.types'

export type EstadoDonacion = 'Único' | 'Mantenimiento'

export interface AutorDonacion {
  nombre: string
  vc: string
}

export interface Donacion {
  id: number
  estado: EstadoDonacion
  numero: string
  nombreLibro: string
  autores: AutorDonacion[]

  editorial: string
  editorial2: string
  anio: string
  edicion: string
  reimpresion: string
  anioReimpresion: string
  paginas: string
  numeroEjemplar: string
  isbn: string
  clave: string
  asignacionArea: string
  subarea: string
  carreraDonante: string
  donacionAdquisicion: string
  numeroCuenta1: string
  alumnoPersona1: string
  numeroCuenta2: string
  alumnoPersona2: string
  fechaFormato: string
  fechaIngreso: string
  periodo: string
  folioComprobacion1: string
  folioComprobacion2: string
  idioma: string
  descripcion: string
  letraPasillo: string
  anaquel: string
  bandeja: string
  rightLeft: string

  cantidadRecibida: number
  tipoMaterial: TipoMaterial
  idMaterial: number
  codigosEjemplares: string[]
  fechaRegistro: string
}

export type DatosDonacion = Omit<
  Donacion,
  'id' | 'idMaterial' | 'codigosEjemplares' | 'fechaRegistro'
>
