import type { InventarioMaterial } from '../../../types/inventario.types'

interface Props {
  inventario: InventarioMaterial[]
  onConsultar: (material: InventarioMaterial) => void
}

function obtenerColorEstado(estado: string): string {
  switch (estado) {
    case 'Activo':
    case 'Disponible':
      return 'bg-[#E3EFE5] text-[#326343]'

    case 'Prestado':
      return 'bg-[#F6EDD9] text-[#89651F]'

    case 'Inactivo':
    case 'Dado de baja':
      return 'bg-[#F5E5E2] text-[#98483F]'

    case 'En reparación':
      return 'bg-[#F7EBDD] text-[#A2602D]'

    case 'Extraviado':
      return 'bg-[#E9ECEF] text-[#58636D]'

    default:
      return 'bg-[#E9ECEF] text-[#58636D]'
  }
}

function obtenerColorModalidad(modalidad: string): string {
  switch (modalidad) {
    case 'Individual':
      return 'bg-[#E7EFF6] text-[#315F86]'

    case 'Cantidad':
      return 'bg-[#E9EEE9] text-[#49634F]'

    case 'Mixto':
      return 'bg-[#E8EDEB] text-[#506B65]'

    default:
      return 'bg-[#ECEEEB] text-[#59665D]'
  }
}

export default function InventarioTable({
  inventario,
  onConsultar,
}: Props) {
  if (inventario.length === 0) {
    return (
      <div className="rounded-xl border border-[#D9D5C9] bg-[#FFFCF6] p-10 text-center shadow-sm">
        <p className="font-medium text-[#26382E]">
          No hay materiales en el inventario.
        </p>

        <p className="mt-1 text-sm text-[#68766C]">
          Registra materiales desde el catálogo bibliográfico para que aparezcan aquí.
        </p>
      </div>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#D9D5C9] bg-[#FFFCF6] shadow-sm">

      <div className="border-b border-[#D9D5C9] p-4">
        <h2 className="font-semibold text-[#26382E]">
          Existencias por material
        </h2>

        <p className="mt-1 text-xs text-[#68766C]">
          Consulta las existencias individuales y por cantidad de cada material.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3">Material</th>
              <th className="px-4 py-3">Clave interna</th>
              <th className="px-4 py-3">Modalidad</th>
              <th className="px-4 py-3 text-center">Individuales</th>
              <th className="px-4 py-3 text-center">Por cantidad</th>
              <th className="px-4 py-3 text-center">Total</th>
              <th className="px-4 py-3">Disponibles</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {inventario.map(material => (
              <tr key={material.idMaterial}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#26382E]">
                    {material.titulo}
                  </p>

                  <p className="mt-1 text-xs text-[#68766C]">
                    {material.tipoMaterial}
                  </p>
                </td>

                <td className="px-4 py-3 text-[#526057]">
                  {material.claveInterna || 'Sin clave'}
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${obtenerColorModalidad(material.modalidad)}`}
                  >
                    {material.modalidad}
                  </span>
                </td>

                <td className="px-4 py-3 text-center font-medium text-[#35443A]">
                  {material.totalIndividuales}
                </td>

                <td className="px-4 py-3 text-center font-medium text-[#35443A]">
                  {material.totalPorCantidad}
                </td>

                <td className="px-4 py-3 text-center font-bold text-[#26382E]">
                  {material.totalExistencias}
                </td>

                <td className="px-4 py-3">
                  <span className="font-bold text-[#39734F]">
                    {material.disponibles}
                  </span>

                  <span className="ml-1 text-xs text-[#68766C]">
                    disponibles
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${obtenerColorEstado(material.estadoMaterial)}`}
                  >
                    {material.estadoMaterial}
                  </span>
                </td>

                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => onConsultar(material)}
                    className="rounded-lg border border-[#315F86] bg-[#E7EFF6] px-3 py-1.5 text-xs font-semibold text-[#315F86] transition hover:bg-[#D7E4EF]"
                  >
                    Consultar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-[#D9D5C9] px-4 py-3 text-xs text-[#68766C]">
        Materiales mostrados: {inventario.length}
      </div>

    </section>
  )
}