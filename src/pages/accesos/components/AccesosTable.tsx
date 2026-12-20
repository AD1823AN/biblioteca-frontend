import type { Acceso } from '../../../types/accesos.types'

interface AccesosTableProps {
  accesos: Acceso[]
}

export default function AccesosTable({
  accesos,
}: AccesosTableProps) {
  if (accesos.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="font-medium text-gray-600">
          No hay movimientos registrados.
        </p>

        <p className="mt-1 text-sm text-gray-400">
          Las entradas y salidas aparecerán aquí.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-5 py-4">Usuario</th>
            <th className="px-5 py-4">Matrícula</th>
            <th className="px-5 py-4">Tipo</th>
            <th className="px-5 py-4">Movimiento</th>
            <th className="px-5 py-4">Método</th>
            <th className="px-5 py-4">Fecha</th>
            <th className="px-5 py-4">Hora</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {accesos.map((acceso) => (
            <tr
              key={acceso.id}
              className="hover:bg-gray-50"
            >
              <td className="px-5 py-4 font-medium text-gray-800">
                {acceso.nombreCompleto}
              </td>

              <td className="px-5 py-4 text-gray-600">
                {acceso.matricula}
              </td>

              <td className="px-5 py-4 text-gray-600">
                {acceso.tipoUsuario}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    acceso.movimiento === 'Entrada'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {acceso.movimiento}
                </span>
              </td>

              <td className="px-5 py-4 text-gray-600">
                {acceso.metodo ?? 'RFID'}
              </td>

              <td className="px-5 py-4 text-gray-600">
                {acceso.fecha ?? '—'}
              </td>

              <td className="px-5 py-4 text-gray-600">
                {acceso.hora ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}