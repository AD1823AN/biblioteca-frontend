
import type { TipoReporte } from '../../../types/reportes.types'

interface FiltrosReportesProps {
  tipo: TipoReporte
  fechaInicio: string
  fechaFin: string
  onTipoChange: (tipo: TipoReporte) => void
  onFechaInicioChange: (fecha: string) => void
  onFechaFinChange: (fecha: string) => void
  onConsultar: () => void
  onMesActual: () => void
}

const opciones = [
  { valor: 'accesos', etiqueta: 'Ingreso y salida por género' },
  { valor: 'materiales', etiqueta: 'Registro de material' },
  { valor: 'prestamos', etiqueta: 'Préstamos' },
  { valor: 'devoluciones', etiqueta: 'Devoluciones' },
  { valor: 'donaciones', etiqueta: 'Donaciones por carrera' },
] as const

export default function FiltrosReportes({
  tipo,
  fechaInicio,
  fechaFin,
  onTipoChange,
  onFechaInicioChange,
  onFechaFinChange,
  onConsultar,
  onMesActual,
}: FiltrosReportesProps) {
  return (
    <section className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm shadow-blue-100">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Consultar reportes e historial
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Selecciona el reporte y el periodo que deseas consultar.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <label
            htmlFor="tipoReporte"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Tipo de reporte
          </label>

          <select
            id="tipoReporte"
            value={tipo}
            onChange={(event) =>
              onTipoChange(event.target.value as TipoReporte)
            }
            className="w-full rounded-lg border border-blue-200 bg-white px-3 py-3 text-sm shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            {opciones.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="fechaInicio"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Fecha inicial
          </label>

          <input
            id="fechaInicio"
            type="date"
            value={fechaInicio}
            max={fechaFin || undefined}
            onChange={(event) => onFechaInicioChange(event.target.value)}
            className="w-full rounded-lg border border-blue-200 bg-white px-3 py-3 text-sm shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="fechaFin"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Fecha final
          </label>

          <input
            id="fechaFin"
            type="date"
            value={fechaFin}
            min={fechaInicio || undefined}
            onChange={(event) => onFechaFinChange(event.target.value)}
            className="w-full rounded-lg border border-blue-200 bg-white px-3 py-3 text-sm shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-col justify-end gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onMesActual}
            className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800 shadow-sm transition hover:border-blue-300 hover:bg-blue-100"
          >
            Mes actual
          </button>

          <button
            type="button"
            onClick={onConsultar}
            className="rounded-lg border border-blue-700 bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-800"
          >
            Consultar
          </button>
        </div>
      </div>
    </section>
  )
}
