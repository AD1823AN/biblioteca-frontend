
import { FileSearch, FileSpreadsheet, Users } from 'lucide-react'

import type { ResultadoReporte } from '../../../types/reportes.types'

interface ReporteTablaProps {
  reporte: ResultadoReporte
  onExportar: () => void
}

const estilosGenero: Record<string, string> = {
  Masculino: 'bg-blue-600',
  Femenino: 'bg-pink-600',
  Otro: 'bg-purple-600',
  'No especificado': 'bg-gray-500',
}

export default function ReporteTabla({
  reporte,
  onExportar,
}: ReporteTablaProps) {
  const estadisticas = reporte.estadisticasGenero ?? []

  const totalMovimientos = estadisticas.reduce(
    (total, item) => total + item.cantidad,
    0,
  )

  const hombres = estadisticas.find(
    (item) => item.genero === 'Masculino',
  )

  const mujeres = estadisticas.find(
    (item) => item.genero === 'Femenino',
  )

  const mostrarEstadisticas =
    Boolean(reporte.estadisticasGenero)

  return (
    <section className="space-y-5">
      {/* ESTADÍSTICAS DE GÉNERO */}
      {mostrarEstadisticas && (
        <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm shadow-blue-100">
          <div className="mb-5 flex items-start gap-3">
            <span className="rounded-lg border border-blue-200 bg-blue-100 p-3 text-blue-700 shadow-sm">
              <Users size={24} />
            </span>

            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Estadísticas por género
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Distribución de los movimientos registrados durante
                el periodo seleccionado.
              </p>
            </div>
          </div>

          {/* TARJETAS DE HOMBRES Y MUJERES */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 shadow-sm shadow-blue-100">
              <p className="text-sm font-medium text-blue-800">
                Hombres
              </p>

              <p className="mt-2 text-3xl font-bold text-blue-900">
                {hombres?.cantidad ?? 0}
              </p>

              <p className="mt-1 text-sm text-blue-700">
                {hombres?.porcentaje ?? 0}% de los movimientos
              </p>
            </div>

            <div className="rounded-xl border border-pink-200 bg-pink-50 p-5 shadow-sm shadow-pink-100">
              <p className="text-sm font-medium text-pink-800">
                Mujeres
              </p>

              <p className="mt-2 text-3xl font-bold text-pink-900">
                {mujeres?.cantidad ?? 0}
              </p>

              <p className="mt-1 text-sm text-pink-700">
                {mujeres?.porcentaje ?? 0}% de los movimientos
              </p>
            </div>
          </div>

          {/* GRÁFICA DE BARRAS */}
          <div>
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <h3 className="font-semibold text-gray-800">
                Distribución por género
              </h3>

              <span className="text-sm text-gray-500">
                Total de movimientos: {totalMovimientos}
              </span>
            </div>

            {totalMovimientos === 0 ? (
              <p className="rounded-lg border border-gray-200 bg-gray-50 p-5 text-center text-sm text-gray-500 shadow-sm">
                No hay movimientos registrados para generar
                las estadísticas de este periodo.
              </p>
            ) : (
              <div className="space-y-5">
                {estadisticas.map((item) => (
                  <div key={item.genero}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-gray-700">
                        {item.genero}
                      </span>

                      <span className="text-sm font-semibold text-gray-800">
                        {item.cantidad} ({item.porcentaje}%)
                      </span>
                    </div>

                    <div
                      className="h-4 w-full overflow-hidden rounded-full border border-gray-200 bg-gray-100 shadow-inner"
                      role="progressbar"
                      aria-label={`Movimientos de género ${item.genero}`}
                      aria-valuenow={item.porcentaje}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          estilosGenero[item.genero] ?? 'bg-gray-500'
                        }`}
                        style={{
                          width: `${item.porcentaje}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TABLA DEL REPORTE */}
      <div className="overflow-hidden rounded-xl border border-blue-200 bg-white shadow-sm shadow-blue-100">
        <div className="flex flex-col justify-between gap-4 border-b border-blue-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              {reporte.titulo}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {reporte.descripcion}
            </p>

            <p className="mt-2 text-sm font-medium text-gray-700">
              Total de registros: {reporte.total}
            </p>
          </div>

          <button
            type="button"
            onClick={onExportar}
            disabled={reporte.total === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-green-700 bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-green-200 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileSpreadsheet size={19} />
            Exportar Excel
          </button>
        </div>

        {reporte.filas.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <FileSearch size={42} className="text-gray-400" />

            <h3 className="mt-3 font-semibold text-gray-700">
              No se encontraron registros
            </h3>

            <p className="mt-1 max-w-md text-sm text-gray-500">
              No existen registros de este tipo durante
              el periodo seleccionado. Intenta consultar
              otro rango de fechas.
            </p>
          </div>
        ) : (
          <div className="max-h-[600px] overflow-auto">
            <table className="min-w-full divide-y divide-blue-100 text-sm">
              <thead className="sticky top-0 z-10 bg-blue-50">
                <tr>
                  {reporte.columnas.map((columna) => (
                    <th
                      key={columna.clave}
                      scope="col"
                      className="whitespace-nowrap px-4 py-3 text-left font-semibold text-gray-700"
                    >
                      {columna.titulo}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {reporte.filas.map((fila, indice) => (
                  <tr
                    key={`${String(fila.id ?? 'registro')}-${indice}`}
                    className="transition hover:bg-blue-50"
                  >
                    {reporte.columnas.map((columna) => (
                      <td
                        key={columna.clave}
                        className="whitespace-nowrap px-4 py-3 text-gray-700"
                      >
                        {String(fila[columna.clave] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
