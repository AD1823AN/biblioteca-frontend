
export type TipoMovimiento = 'Entrada' | 'Salida'

export type MetodoAcceso = 'RFID' | 'Manual'

export interface Acceso {
  id: string

  usuarioId: number
  matricula: string
  nombreCompleto: string
  tipoUsuario: string

  codigoRfid?: string

  movimiento: TipoMovimiento
  metodo: MetodoAcceso

  /**
   * Fecha y hora completas en formato ISO.
   * Permite ordenar los movimientos correctamente.
   */
  fechaHora?: string

  /**
   * Se conservan para mostrar registros antiguos
   * que ya estaban guardados en localStorage.
   */
  fecha?: string
  hora?: string
}
