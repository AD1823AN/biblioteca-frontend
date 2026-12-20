
import type { Prestamo } from './prestamos.types'

export type EstadoAdeudo = 'Estable' | 'Proximo' | 'Adeudo'

export type FiltroAdeudo = 'Todos' | EstadoAdeudo

export interface AdeudoItem {
  prestamo: Prestamo
  estado: EstadoAdeudo
  diasRestantes: number
  diasRetraso: number
}
