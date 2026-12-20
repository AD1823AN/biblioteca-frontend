
import type { Actividad } from '../../../types/actividades.types'

interface ActividadesTableProps {
  actividades: Actividad[]
  busqueda?: string
}

export default function ActividadesTable({
  actividades,
  busqueda = '',
}: ActividadesTableProps) {
  if (actividades.length === 0) {
    const hayBusqueda = busqueda.trim().length > 0

    return (
      <div className="rounded-xl border border-[#E9C98A] bg-white p-8 text-center text-sm text-gray-500">
        {hayBusqueda
          ? 'No se encontraron actividades que coincidan con tu búsqueda.'
          : 'No hay actividades registradas.'}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#AFC9DF] bg-white">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-4 py-3">Usuario</th>
            <th className="px-4 py-3">Matrícula</th>
            <th className="px-4 py-3">Actividad</th>
            <th className="px-4 py-3">Descripción</th>
            <th className="px-4 py-3">Material</th>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3">Hora</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {actividades.map((actividad) => (
            <tr
              key={actividad.id}
              className="hover:bg-gray-50"
            >
              <td className="px-4 py-3 font-medium text-gray-800">
                {actividad.nombreCompleto}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {actividad.matricula}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {actividad.tipoActividad}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {actividad.descripcion}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {actividad.material || '—'}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {actividad.fecha}
              </td>

              <td className="px-4 py-3 text-gray-600">
                {actividad.hora}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
