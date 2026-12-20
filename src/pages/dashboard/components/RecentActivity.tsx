
import type { RecentActivity } from '../../../types/dashboard.types'

interface RecentActivityProps {
  activities: RecentActivity[]
}

const statusStyles = {
  Registrado: 'bg-[#78A9DF] text-[#173D69]',
  Pendiente: 'bg-[#E8BD55] text-[#62420A]',
  Devuelto: 'bg-[#75BD7D] text-[#173F25]',
  Vencido: 'bg-[#E58D79] text-[#682D23]',
}

export function RecentActivityTable({
  activities,
}: RecentActivityProps) {
  const actividadesRecientes = activities.slice(0, 10)

  return (
    <section className="overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-[0_3px_12px_rgba(39,65,45,0.07)]">

      {/* ENCABEZADO */}
      <div className="flex flex-col gap-3 border-b border-[#D8DED8] bg-[#F2F5F0] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h2 className="text-lg font-bold text-[#244A35]">
            Actividad reciente
          </h2>

          <p className="mt-1 text-sm text-[#65756A]">
            Movimientos registrados en la biblioteca
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#75BD7D] px-3 py-1.5 text-sm font-bold text-[#173F25]">
            {actividadesRecientes.length} registros
          </span>

          <span className="rounded-full border border-[#D8DED8] bg-white px-3 py-1.5 text-xs font-medium text-[#65756A]">
            Más recientes
          </span>
        </div>
      </div>

      {/* TABLA */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">

          <thead className="bg-[#35413A] text-xs uppercase tracking-wide text-white">
            <tr>
              <th className="px-5 py-4 font-semibold">Usuario</th>
              <th className="px-5 py-4 font-semibold">Movimiento</th>
              <th className="px-5 py-4 font-semibold">Material</th>
              <th className="px-5 py-4 font-semibold">Hora</th>
              <th className="px-5 py-4 font-semibold">Estado</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E0E6DF]">
            {actividadesRecientes.length > 0 ? (
              actividadesRecientes.map((activity, index) => (
                <tr
                  key={activity.id}
                  className={`transition-colors duration-200 hover:bg-[#E9EEE8] ${
                    index % 2 === 0
                      ? 'bg-white'
                      : 'bg-[#F4F6F3]'
                  }`}
                >
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#355440]">
                    {activity.user}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-[#465B4C]">
                    {activity.action}
                  </td>

                  <td className="px-5 py-4 text-[#465B4C]">
                    {activity.material}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-[#65756A]">
                    {activity.date}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[activity.status]}`}
                    >
                      {activity.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-12 text-center"
                >
                  <div className="flex flex-col items-center gap-2">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0E8] text-[#397653]">
                      <span className="text-xl">—</span>
                    </span>

                    <p className="font-semibold text-[#355440]">
                      No hay movimientos registrados
                    </p>

                    <p className="text-sm text-[#7B877E]">
                      Cuando se registren actividades, aparecerán aquí.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      {/* PIE */}
      <div className="flex items-center justify-between border-t border-[#D8DED8] bg-[#F8FAF7] px-5 py-3">
        <p className="text-xs text-[#65756A]">
          Resumen de movimientos de la biblioteca
        </p>

        <p className="text-xs font-semibold text-[#397653]">
          Máximo 10 registros
        </p>
      </div>

    </section>
  )
}
