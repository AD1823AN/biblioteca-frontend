export type EstadoSolicitud =
  | 'Pendiente'
  | 'En revisión'
  | 'Aprobada'
  | 'Rechazada'
  | 'Atendida'

export interface SolicitudMaterial {
  id: string

  // Datos del usuario que realiza la solicitud.
  usuarioId: number
  nombreSolicitante: string
  matriculaSolicitante: string
  carreraAreaSolicitante: string

  // Datos del material solicitado.
  tituloSolicitado: string
  autor: string
  motivo: string
  fechaSolicitud: string
  estado: EstadoSolicitud
  observaciones: string
}