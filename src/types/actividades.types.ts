
export type TipoActividad =
  | 'Consulta de material'
  | 'Uso de computadora'
  | 'Estudio en sala'
  | 'Investigación'
  | 'Otra'

export interface Actividad {
  id: string

  usuarioId: number
  matricula: string
  nombreCompleto: string

  tipoActividad: TipoActividad
  descripcion: string
  material?: string

  fecha: string
  hora: string
}
