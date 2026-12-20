
import type {
  EstadoSolicitud,
  SolicitudMaterial,
} from '../../../types/solicitudes.types'

import { useAuth } from '../../../context/AuthContext'

interface SolicitudesTableProps {
  solicitudes: SolicitudMaterial[]
  onCambiarEstado: (
    id: string,
    estado: EstadoSolicitud,
  ) => void
}

function obtenerColorEstado(estado: EstadoSolicitud) {
  const colores: Record<EstadoSolicitud, string> = {
    Pendiente: 'bg-yellow-100 text-yellow-800',
    'En revisión': 'bg-blue-100 text-blue-800',
    Aprobada: 'bg-green-100 text-green-800',
    Rechazada: 'bg-red-100 text-red-800',
    Atendida: 'bg-gray-100 text-gray-700',
  }

  return colores[estado]
}

export default function SolicitudesTable({
  solicitudes,
  onCambiarEstado,
}: SolicitudesTableProps) {
  const { tienePermiso } = useAuth()

  const puedeEditar = tienePermiso('solicitudes', 'editar')

  if (solicitudes.length === 0) {
    return (
      <div className="rounded-xl border border-blue-200 bg-white p-8 text-center shadow-sm shadow-blue-100">
        <p className="font-medium text-gray-700">
          No hay solicitudes registradas.
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Cuando se registre una solicitud, aparecerá en esta sección.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-blue-200 bg-white shadow-sm shadow-blue-100">
      <table className="w-full min-w-[1000px] text-left text-sm">
        <thead className="border-b border-blue-200 bg-blue-50 text-gray-700">
          <tr>
            <th className="px-4 py-4">ID solicitud</th>
            <th className="px-4 py-4">Material solicitado</th>
            <th className="px-4 py-4">Autor</th>
            <th className="px-4 py-4">Carrera o área</th>
            <th className="px-4 py-4">Fecha</th>
            <th className="px-4 py-4">Estado</th>

            {puedeEditar && (
              <th className="px-4 py-4">Actualizar estado</th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-blue-100">
          {solicitudes.map((solicitud) => (
            <tr
              key={solicitud.id}
              className="transition-colors hover:bg-blue-50"
            >
              <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-700">
                {solicitud.id}
              </td>

              <td className="px-4 py-4">
                <p className="font-medium text-gray-800">
                  {solicitud.tituloSolicitado}
                </p>

                <p className="mt-1 max-w-xs text-xs text-gray-500">
                  {solicitud.motivo}
                </p>
              </td>

              <td className="px-4 py-4">
                {solicitud.autor}
              </td>

              <td className="px-4 py-4">
                {solicitud.carreraAreaSolicitante}
              </td>

              <td className="whitespace-nowrap px-4 py-4">
                {solicitud.fechaSolicitud}
              </td>

              <td className="px-4 py-4">
                <span
                  className={`inline-flex rounded-full border border-current/10 px-3 py-1 text-xs font-semibold ${obtenerColorEstado(
                    solicitud.estado,
                  )}`}
                >
                  {solicitud.estado}
                </span>
              </td>

              {puedeEditar && (
                <td className="px-4 py-4">
                  <select
                    aria-label={`Cambiar estado de ${solicitud.id}`}
                    value={solicitud.estado}
                    onChange={(evento) =>
                      onCambiarEstado(
                        solicitud.id,
                        evento.target.value as EstadoSolicitud,
                      )
                    }
                    className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="En revisión">En revisión</option>
                    <option value="Aprobada">Aprobada</option>
                    <option value="Rechazada">Rechazada</option>
                    <option value="Atendida">Atendida</option>
                  </select>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
