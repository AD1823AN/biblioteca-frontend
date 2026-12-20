
import type { EstadoAdeudo as EstadoAdeudoTipo } from '../../../types/adeudos.types'

interface EstadoAdeudoProps {
  estado: EstadoAdeudoTipo
}

export default function EstadoAdeudo({
  estado,
}: EstadoAdeudoProps) {
  const estilos = {
    Estable: 'bg-green-100 text-green-800',
    Proximo: 'bg-yellow-100 text-yellow-900',
    Adeudo: 'bg-red-100 text-red-800',
  }

  const etiquetas = {
    Estable: 'Estable',
    Proximo: 'Se acerca la fecha límite',
    Adeudo: 'Adeudo',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${estilos[estado]}`}
    >
      {etiquetas[estado]}
    </span>
  )
}
