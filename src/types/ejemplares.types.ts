import type { UbicacionMaterial } from './libros.types'

export type EstadoEjemplar =
  | 'Disponible'
  | 'Prestado'
  | 'En reparación'
  | 'Extraviado'
  | 'Dado de baja'

export interface Ejemplar {
  id: number
  libroId: number
  codigoEjemplar: string
  estado: EstadoEjemplar
  ubicacion?: UbicacionMaterial
  fechaRegistro: string
  observaciones?: string
}