
export type TipoMovimientoCatalogo =
  | 'Registro'
  | 'Edición'
  | 'Desactivación'
  | 'Reactivación'

export interface MovimientoCatalogo {
  id: string
  tipo: TipoMovimientoCatalogo
  idMaterial: number
  tituloMaterial: string
  claveInterna: string
  descripcion: string
  fecha: string
}
