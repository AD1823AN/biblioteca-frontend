
import type { AdeudoItem } from '../../../types/adeudos.types'
import EstadoAdeudo from '../components/ EstadoAdeudo'

interface AlertasTableProps {
  adeudos: AdeudoItem[]
}

function formatearFecha(fecha: string): string {
  if (!fecha) return 'Sin fecha'

  const [anio, mes, dia] = fecha.split('-')

  if (!anio || !mes || !dia) return fecha

  return `${dia}/${mes}/${anio}`
}

export default function AlertasTable({
  adeudos,
}: AlertasTableProps) {
  if (adeudos.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="text-lg font-semibold text-gray-700">
          No hay préstamos en esta categoría.
        </p>
        <p className="mt-2 text-sm text-gray-500">
          Cuando existan préstamos que coincidan, aparecerán aquí.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead className="bg-gray-50">
            <tr className="text-sm text-gray-600">
              <th className="px-4 py-4 font-semibold">Responsable del adeudo</th>
              <th className="px-4 py-4 font-semibold">Carrera / Sector</th>
              <th className="px-4 py-4 font-semibold">Matrícula</th>
              <th className="px-4 py-4 font-semibold">Préstamo</th>
              <th className="px-4 py-4 font-semibold">Material</th>
              <th className="px-4 py-4 font-semibold">Fecha límite</th>
              <th className="px-4 py-4 font-semibold">Días de retraso</th>
              <th className="px-4 py-4 font-semibold">Estado</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {adeudos.map((item) => (
              <tr
                key={item.prestamo.id}
                className="transition hover:bg-gray-50"
              >
                <td className="px-4 py-4">
                  <p className="font-semibold text-gray-800">
                    {item.prestamo.usuario.nombreCompleto}
                  </p>
                </td>

                <td className="px-4 py-4 text-sm text-gray-700">
                  {item.prestamo.usuario.carreraArea || 'No especificada'}
                </td>

                <td className="px-4 py-4 text-sm text-gray-700">
                  {item.prestamo.usuario.matricula}
                </td>

                <td className="px-4 py-4 text-sm font-medium text-gray-700">
                  #{item.prestamo.id}
                </td>

                <td className="max-w-[220px] px-4 py-4 text-sm text-gray-700">
                  <p className="truncate" title={item.prestamo.tituloMaterial}>
                    {item.prestamo.tituloMaterial}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {item.prestamo.codigoEjemplar || 'Sin código de ejemplar'}
                  </p>
                </td>

                <td className="px-4 py-4 text-sm text-gray-700">
                  {formatearFecha(
                    item.prestamo.fechaDevolucionEsperada,
                  )}
                </td>

                <td className="px-4 py-4">
                  {item.estado === 'Adeudo' ? (
                    <span className="font-bold text-red-700">
                      {item.diasRetraso} {item.diasRetraso === 1 ? 'día' : 'días'}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-600">
                      Sin retraso
                    </span>
                  )}
                </td>

                <td className="px-4 py-4">
                  <EstadoAdeudo estado={item.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-200 px-4 py-3">
        <p className="text-sm text-gray-600">
          Total de préstamos mostrados: {adeudos.length}
        </p>
      </div>
    </div>
  )
}
