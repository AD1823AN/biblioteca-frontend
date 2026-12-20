
export type TipoNotificacion =
  | 'success'
  | 'warning'
  | 'error'
  | 'info'

export interface Notificacion {
  id: string
  tipo: TipoNotificacion
  titulo: string
  mensaje: string
  fecha: string
  leida: boolean
}
