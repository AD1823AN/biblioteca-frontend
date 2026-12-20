
import type { FiltroAdeudo } from '../../../types/adeudos.types'

interface ResumenAdeudosProps {
  estables: number
  proximos: number
  adeudos: number
  filtroActivo: FiltroAdeudo
  onFiltrar: (filtro: FiltroAdeudo) => void
}

export default function ResumenAdeudos({
  estables,
  proximos,
  adeudos,
  filtroActivo,
  onFiltrar,
}: ResumenAdeudosProps) {
  const tarjetas = [
    {
      estado: 'Estable' as const,
      titulo: 'Préstamos estables',
      cantidad: estables,
      descripcion: 'Más de 3 días para devolver',
      estilos: 'border-green-200 hover:border-green-400',
      texto: 'text-green-700',
    },
    {
      estado: 'Proximo' as const,
      titulo: 'Próximos a vencer',
      cantidad: proximos,
      descripcion: 'De 0 a 3 días para devolver',
      estilos: 'border-yellow-200 hover:border-yellow-400',
      texto: 'text-yellow-700',
    },
    {
      estado: 'Adeudo' as const,
      titulo: 'Adeudos',
      cantidad: adeudos,
      descripcion: 'Préstamos fuera de plazo',
      estilos: 'border-red-200 hover:border-red-400',
      texto: 'text-red-700',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tarjetas.map((tarjeta) => (
        <button
          key={tarjeta.estado}
          type="button"
          aria-pressed={filtroActivo === tarjeta.estado}
          onClick={() =>
            onFiltrar(
              filtroActivo === tarjeta.estado
                ? 'Todos'
                : tarjeta.estado,
            )
          }
          className={`rounded-xl border-2 bg-white p-5 text-left shadow-sm transition hover:shadow-md ${tarjeta.estilos} ${
            filtroActivo === tarjeta.estado
              ? 'ring-2 ring-offset-2 ring-gray-300'
              : ''
          }`}
        >
          <p className={`text-base font-semibold ${tarjeta.texto}`}>
            {tarjeta.titulo}
          </p>

          <p className={`mt-2 text-3xl font-bold ${tarjeta.texto}`}>
            {tarjeta.cantidad}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            {tarjeta.descripcion}
          </p>
        </button>
      ))}
    </section>
  )
}
