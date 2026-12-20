
interface ResumenInventario {
  totalMateriales: number
  materialesActivos: number
  materialesInactivos: number
  totalExistencias: number
  disponibles: number
  prestados: number
  enReparacion: number
  extraviados: number
  dadosDeBaja: number
}

export type FiltroRapidoInventario =
  | 'Todos'
  | 'Con existencias'
  | 'Disponibles'
  | 'Prestados'
  | 'En reparación'
  | 'Dados de baja'
  | 'Extraviados'
  | 'Activo'
  | 'Inactivo'

interface Props {
  resumen: ResumenInventario
  filtroActivo: FiltroRapidoInventario
  onFiltrar: (filtro: FiltroRapidoInventario) => void
}

const indicadores = [
  {
    titulo: 'Materiales registrados',
    descripcion: 'Consultar todo el inventario',
    campo: 'totalMateriales',
    filtro: 'Todos',
    color: 'border-[#AFC9E7] bg-[#C4D9F1] hover:border-[#789FCB]',
    seleccionado: 'border-[#315783] bg-[#C4D9F1] ring-2 ring-[#315783]/20',
    texto: 'text-[#315783]',
    numero: 'text-[#24466D]',
    hover: 'hover:bg-[#B8D1EC]',
  },
  {
    titulo: 'Existencias totales',
    descripcion: 'Total de ejemplares registrados',
    campo: 'totalExistencias',
    filtro: 'Todos',
    color: 'border-[#C9AEDF] bg-[#DCC8EB] hover:border-[#A987C4]',
    seleccionado: 'border-[#64427E] bg-[#DCC8EB] ring-2 ring-[#64427E]/20',
    texto: 'text-[#64427E]',
    numero: 'text-[#56366F]',
    hover: 'hover:bg-[#D2B9E4]',
  },
  {
    titulo: 'Disponibles',
    descripcion: 'Ejemplares disponibles',
    campo: 'disponibles',
    filtro: 'Disponibles',
    color: 'border-[#A8D3AC] bg-[#C5E5C7] hover:border-[#78B782]',
    seleccionado: 'border-[#285C38] bg-[#C5E5C7] ring-2 ring-[#285C38]/20',
    texto: 'text-[#285C38]',
    numero: 'text-[#214D30]',
    hover: 'hover:bg-[#B7DDBA]',
  },
  {
    titulo: 'Prestados',
    descripcion: 'Ejemplares en préstamo',
    campo: 'prestados',
    filtro: 'Prestados',
    color: 'border-[#E2A99A] bg-[#F0C5B9] hover:border-[#D88D7B]',
    seleccionado: 'border-[#8E4033] bg-[#F0C5B9] ring-2 ring-[#8E4033]/20',
    texto: 'text-[#8E4033]',
    numero: 'text-[#79372D]',
    hover: 'hover:bg-[#EAB6A8]',
  },
  {
    titulo: 'En reparación',
    descripcion: 'Requieren mantenimiento',
    campo: 'enReparacion',
    filtro: 'En reparación',
    color: 'border-[#DFC77F] bg-[#F0D99B] hover:border-[#CBAE58]',
    seleccionado: 'border-[#785316] bg-[#F0D99B] ring-2 ring-[#785316]/20',
    texto: 'text-[#785316]',
    numero: 'text-[#684710]',
    hover: 'hover:bg-[#EBD18A]',
  },
  {
    titulo: 'Dados de baja',
    descripcion: 'Ejemplares fuera de servicio',
    campo: 'dadosDeBaja',
    filtro: 'Dados de baja',
    color: 'border-[#DDA8A8] bg-[#EBC5C5] hover:border-[#CB8989]',
    seleccionado: 'border-[#873F3F] bg-[#EBC5C5] ring-2 ring-[#873F3F]/20',
    texto: 'text-[#873F3F]',
    numero: 'text-[#713434]',
    hover: 'hover:bg-[#E3B5B5]',
  },
] as const

export default function InventarioResumen({
  resumen,
  filtroActivo,
  onFiltrar,
}: Props) {
  return (
    <div className="space-y-4">

      {/* Tarjetas principales */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {indicadores.map(indicador => {
          const seleccionado = filtroActivo === indicador.filtro

          return (
            <button
              key={indicador.campo}
              type="button"
              aria-pressed={seleccionado}
              onClick={() => onFiltrar(indicador.filtro)}
              className={`rounded-2xl border p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                indicador.color
              } ${indicador.hover} ${
                seleccionado
                  ? indicador.seleccionado + ' shadow-md'
                  : ''
              }`}
            >
              <p className={`text-sm font-semibold ${indicador.texto}`}>
                {indicador.titulo}
              </p>

              <p className={`mt-1 text-3xl font-bold ${indicador.numero}`}>
                {resumen[indicador.campo]}
              </p>

              <p className="mt-1 text-sm text-[#526052]">
                {indicador.descripcion}
              </p>
            </button>
          )
        })}
      </section>

      {/* Indicadores secundarios */}
      <section className="rounded-2xl border border-[#D8DED8] bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold text-[#35413A]">
          Estado de los materiales
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          {/* Materiales activos */}
          <button
            type="button"
            aria-pressed={filtroActivo === 'Activo'}
            onClick={() => onFiltrar('Activo')}
            className={`rounded-xl border p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              filtroActivo === 'Activo'
                ? 'border-[#285C38] bg-[#C5E5C7] ring-2 ring-[#285C38]/20'
                : 'border-[#A8D3AC] bg-[#C5E5C7] hover:border-[#78B782] hover:bg-[#B7DDBA]'
            }`}
          >
            <p className="text-sm font-semibold text-[#285C38]">
              Materiales activos
            </p>
            <p className="mt-1 text-2xl font-bold text-[#214D30]">
              {resumen.materialesActivos}
            </p>
          </button>

          {/* Materiales inactivos */}
          <button
            type="button"
            aria-pressed={filtroActivo === 'Inactivo'}
            onClick={() => onFiltrar('Inactivo')}
            className={`rounded-xl border p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              filtroActivo === 'Inactivo'
                ? 'border-[#873F3F] bg-[#EBC5C5] ring-2 ring-[#873F3F]/20'
                : 'border-[#DDA8A8] bg-[#EBC5C5] hover:border-[#CB8989] hover:bg-[#E3B5B5]'
            }`}
          >
            <p className="text-sm font-semibold text-[#873F3F]">
              Materiales inactivos
            </p>
            <p className="mt-1 text-2xl font-bold text-[#713434]">
              {resumen.materialesInactivos}
            </p>
          </button>

          {/* Ejemplares extraviados */}
          <button
            type="button"
            aria-pressed={filtroActivo === 'Extraviados'}
            onClick={() => onFiltrar('Extraviados')}
            className={`rounded-xl border p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              filtroActivo === 'Extraviados'
                ? 'border-[#785316] bg-[#F0D99B] ring-2 ring-[#785316]/20'
                : 'border-[#DFC77F] bg-[#F0D99B] hover:border-[#CBAE58] hover:bg-[#EBD18A]'
            }`}
          >
            <p className="text-sm font-semibold text-[#785316]">
              Ejemplares extraviados
            </p>
            <p className="mt-1 text-2xl font-bold text-[#684710]">
              {resumen.extraviados}
            </p>
          </button>

        </div>
      </section>

    </div>
  )
}
