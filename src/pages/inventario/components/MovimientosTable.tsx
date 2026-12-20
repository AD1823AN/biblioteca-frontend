import type {
  MovimientoInventario,
} from '../../../types/inventario.types'

interface Props {
  movimientos: MovimientoInventario[]
}

function obtenerColorMovimiento(tipo: string): string {
  switch (tipo) {
    case 'Alta':
      return 'bg-[#E3EFE5] text-[#326343]'

    case 'Baja':
      return 'bg-[#F5E5E2] text-[#98483F]'

    case 'Ajuste':
      return 'bg-[#E7EFF6] text-[#315F86]'

    case 'Cambio de estado':
      return 'bg-[#F7EBDD] text-[#A2602D]'

    default:
      return 'bg-[#ECEEEB] text-[#59665D]'
  }
}

function formatearFecha(fecha: string): string {
  const fechaValida = new Date(fecha)

  if (Number.isNaN(fechaValida.getTime())) {
    return 'Fecha no disponible'
  }

  return fechaValida.toLocaleString('es-MX', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export default function MovimientosTable({
  movimientos,
}: Props) {
  const movimientosOrdenados = [...movimientos].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
  )

  return (
    <section className="overflow-hidden rounded-xl border border-[#D9D5C9] bg-[#FFFCF6] shadow-sm">

      <div className="border-b border-[#D9D5C9] p-4">
        <h2 className="font-semibold text-[#26382E]">
          Historial de movimientos
        </h2>

        <p className="mt-1 text-xs text-[#68766C]">
          Registro de altas, bajas, ajustes y cambios de estado.
        </p>
      </div>

      {movimientosOrdenados.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-semibold text-[#35443A]">
            Todavía no hay movimientos registrados.
          </p>

          <p className="mt-1 text-xs text-[#68766C]">
            Cuando registres una operación aparecerá en este historial.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Movimiento</th>
                <th className="px-4 py-3 text-center">Cantidad</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Motivo</th>
                <th className="px-4 py-3">Responsable</th>
              </tr>
            </thead>

            <tbody>
              {movimientosOrdenados.map(movimiento => (
                <tr key={movimiento.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-[#526057]">
                    {formatearFecha(movimiento.fecha)}
                  </td>

                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#26382E]">
                      {movimiento.tituloMaterial}
                    </p>

                    <p className="text-xs text-[#68766C]">
                      ID: {movimiento.idMaterial}
                    </p>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${obtenerColorMovimiento(movimiento.tipo)}`}
                    >
                      {movimiento.tipo}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-center font-bold text-[#26382E]">
                    {movimiento.cantidad}
                  </td>

                  <td className="px-4 py-3 text-[#526057]">
                    {movimiento.tipo === 'Cambio de estado'
                      ? `${movimiento.estadoAnterior} → ${movimiento.estadoNuevo}`
                      : movimiento.estado}
                  </td>

                  <td className="max-w-xs px-4 py-3 text-[#526057]">
                    {movimiento.motivo}
                  </td>

                  <td className="px-4 py-3 text-[#526057]">
                    {movimiento.responsable}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="border-t border-[#D9D5C9] px-4 py-3 text-xs text-[#68766C]">
        Movimientos registrados: {movimientos.length}
      </div>

    </section>
  )
}