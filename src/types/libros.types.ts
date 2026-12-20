
export type TipoMaterial =
  | 'Libro'
  | 'Revista'
  | 'CD'
  | 'Enciclopedia'
  | 'Tesis'
  | 'Informe de residencias'
  | 'Manual'
  | 'Otro'

export type EstadoMaterial = 'Activo' | 'Inactivo'

export type EstadoEjemplar =
  | 'Disponible'
  | 'Prestado'
  | 'En reparación'
  | 'Extraviado'
  | 'Dado de baja'

export type EstadoPrestamo =
  | 'Prestado'
  | 'Devuelto'
  | 'Vencido'

export interface UbicacionMaterial {
  pasillo: string
  estante: string
  nivel: string
}

export interface Ejemplar {
  id: number
  codigo: string
  estado: EstadoEjemplar
  ubicacion: UbicacionMaterial
  fechaRegistro: string
}

export interface HistorialPrestamo {
  id: number
  nombreUsuario: string
  matricula: string
  codigoEjemplar: string
  fechaPrestamo: string
  fechaDevolucionEsperada: string
  fechaDevolucionReal?: string
  estado: EstadoPrestamo
}

export interface Libro {
  id: number
  titulo: string
  autores: string[]
  tipoMaterial: TipoMaterial
  clasificacion: string
  editorial: string
  anioPublicacion: number
  isbn?: string
  descripcion: string
  claveInterna: string
  areaConocimiento: string
  ubicacion: UbicacionMaterial
  ejemplares: Ejemplar[]
  historialPrestamos?: HistorialPrestamo[]
  estado: EstadoMaterial
  fechaRegistro: string
  fechaActualizacion?: string
}
