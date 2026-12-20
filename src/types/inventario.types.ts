
import type { EstadoEjemplar } from './libros.types'

export type ModalidadInventario =
  | 'Individual'
  | 'Cantidad'
  | 'Mixto'

export type TipoMovimientoInventario =
  | 'Alta'
  | 'Baja'
  | 'Ajuste'
  | 'Cambio de estado'

export interface ExistenciasPorEstado {
  Disponible: number
  Prestado: number
  'En reparación': number
  Extraviado: number
  'Dado de baja': number
}

export interface ConfiguracionInventario {
  idMaterial: number
  modalidad: ModalidadInventario
  existencias: ExistenciasPorEstado
  fechaActualizacion: string
}

export interface InventarioMaterial {
  idMaterial: number
  titulo: string
  tipoMaterial: string
  claveInterna: string
  editorial: string
  estadoMaterial: 'Activo' | 'Inactivo'
  modalidad: ModalidadInventario

  totalIndividuales: number
  totalPorCantidad: number
  totalExistencias: number

  individuales: ExistenciasPorEstado
  cantidades: ExistenciasPorEstado

  disponibles: number
  prestados: number
  enReparacion: number
  extraviados: number
  dadosDeBaja: number
}

export interface MovimientoInventario {
  id: number
  idMaterial: number
  tituloMaterial: string
  tipo: TipoMovimientoInventario
  cantidad: number
  estado: EstadoEjemplar
  estadoAnterior?: EstadoEjemplar
  estadoNuevo?: EstadoEjemplar
  motivo: string
  fecha: string
  responsable: string
}

export interface DatosMovimientoInventario {
  idMaterial: number
  tipo: TipoMovimientoInventario
  cantidad: number
  estado: EstadoEjemplar
  estadoAnterior?: EstadoEjemplar
  estadoNuevo?: EstadoEjemplar
  motivo: string
  responsable: string
}
