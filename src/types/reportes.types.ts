
export type TipoReporte =
  | 'accesos'
  | 'materiales'
  | 'prestamos'
  | 'devoluciones'
  | 'donaciones'

export type FiltroMovimientoAcceso =
  | 'ingresos'
  | 'salidas'
  | 'ambos'

export interface FiltroReporte {
  tipo: TipoReporte
  fechaInicio: string
  fechaFin: string
}

export interface ColumnaReporte {
  clave: string
  titulo: string
}

export interface FilaReporte {
  [clave: string]: string | number
}

export interface EstadisticaGenero {
  genero: string
  cantidad: number
  porcentaje: number
}

export interface ResultadoReporte {
  titulo: string
  descripcion: string
  columnas: ColumnaReporte[]
  filas: FilaReporte[]
  total: number
  estadisticasGenero?: EstadisticaGenero[]
}

export interface ResumenReportes {
  accesos: number
  materiales: number
  prestamos: number
  devoluciones: number
  donaciones: number
}
