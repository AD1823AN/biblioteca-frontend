
export type TipoMovimientoUsuario =
  | 'Registro'
  | 'Edición'
  | 'Estado'

export interface HistorialUsuario {
  id: string
  usuarioId: number
  nombreUsuario: string
  tipoMovimiento: TipoMovimientoUsuario
  descripcion: string
  fecha: string
}
