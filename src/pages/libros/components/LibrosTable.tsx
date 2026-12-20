
import { useAuth } from '../../../context/AuthContext'
import type { Libro } from '../../../types/libros.types'

interface LibrosTableProps {
  libros: Libro[]
  onConsultar: (libro: Libro) => void
  onEditar: (libro: Libro) => void
  onDesactivar: (libro: Libro) => void
  onReactivar: (libro: Libro) => void
}

export default function LibrosTable({
  libros,
  onConsultar,
  onEditar,
  onDesactivar,
  onReactivar,
}: LibrosTableProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeEditar =
    esAdmin || tienePermiso('libros', 'editar')

  if (libros.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E9C98A] bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
        </div>

        <p className="font-medium text-gray-700">
          No se encontraron materiales.
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Prueba con otra búsqueda o registra un nuevo material.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#AFC9DF] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-[#315F86] text-white">
            <tr>
              <th className="px-4 py-4 font-semibold">Material</th>
              <th className="px-4 py-4 font-semibold">Autor(es)</th>
              <th className="px-4 py-4 font-semibold">Tipo</th>
              <th className="px-4 py-4 text-center font-semibold">
                Total ejemplares
              </th>
              <th className="px-4 py-4 text-center font-semibold">
                Disponibles
              </th>
              <th className="px-4 py-4 text-center font-semibold">
                Prestados
              </th>
              <th className="px-4 py-4 font-semibold">Clave interna</th>
              <th className="px-4 py-4 font-semibold">Ubicación</th>
              <th className="px-4 py-4 font-semibold">Estado</th>
              <th className="px-4 py-4 font-semibold">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {libros.map((libro) => {
              const ejemplares = libro.ejemplares ?? []

              const total = ejemplares.length

              const disponibles = ejemplares.filter(
                (ejemplar) => ejemplar.estado === 'Disponible',
              ).length

              const prestados = ejemplares.filter(
                (ejemplar) => ejemplar.estado === 'Prestado',
              ).length

              return (
                <tr
                  key={libro.id}
                  className="transition-colors odd:bg-white even:bg-[#F6F9FC] hover:bg-[#EAF1F7]"
                >
                  {/* MATERIAL */}
                  <td className="px-4 py-4">
                    <p className="font-semibold text-gray-800">
                      {libro.titulo}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {libro.editorial} · {libro.anioPublicacion}
                    </p>
                  </td>

                  {/* AUTORES */}
                  <td className="px-4 py-4 text-gray-600">
                    <div className="max-w-[220px]">
                      {libro.autores.join(', ')}
                    </div>
                  </td>

                  {/* TIPO */}
                  <td className="px-4 py-4 text-gray-600">
                    {libro.tipoMaterial}
                  </td>

                  {/* TOTAL DE EJEMPLARES */}
                  <td className="px-4 py-4 text-center">
                    <span className="inline-flex min-w-9 justify-center rounded-lg bg-[#315F86]/10 px-3 py-1.5 font-bold text-[#315F86]">
                      {total}
                    </span>
                  </td>

                  {/* DISPONIBLES */}
                  <td className="px-4 py-4 text-center">
                    <span className="inline-flex min-w-9 justify-center rounded-lg bg-green-50 px-3 py-1.5 font-bold text-green-700">
                      {disponibles}
                    </span>
                  </td>

                  {/* PRESTADOS */}
                  <td className="px-4 py-4 text-center">
                    <span className="inline-flex min-w-9 justify-center rounded-lg bg-orange-50 px-3 py-1.5 font-bold text-orange-700">
                      {prestados}
                    </span>
                  </td>

                  {/* CLAVE INTERNA */}
                  <td className="px-4 py-4 text-gray-600">
                    {libro.claveInterna}
                  </td>

                  {/* UBICACIÓN */}
                  <td className="px-4 py-4 text-gray-600">
                    <span className="whitespace-nowrap font-medium">
                      Pasillo {libro.ubicacion.pasillo}
                    </span>

                    <br />

                    <span className="whitespace-nowrap text-xs text-gray-500">
                      Estante {libro.ubicacion.estante}, nivel{' '}
                      {libro.ubicacion.nivel}
                    </span>
                  </td>

                  {/* ESTADO */}
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        libro.estado === 'Activo'
                          ? 'bg-green-50 text-green-700 ring-1 ring-green-200'
                          : 'bg-gray-100 text-gray-600 ring-1 ring-gray-200'
                      }`}
                    >
                      {libro.estado}
                    </span>
                  </td>

                  {/* ACCIONES */}
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onConsultar(libro)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-sm transition hover:border-[#315F86] hover:bg-[#315F86]/5 hover:text-[#315F86]"
                      >
                        Ver ficha
                      </button>

                      {puedeEditar && (
                        <>
                          {libro.estado === 'Activo' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onEditar(libro)}
                                className="rounded-lg bg-[#315F86] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#274D6D]"
                              >
                                Editar
                              </button>

                              <button
                                type="button"
                                onClick={() => onDesactivar(libro)}
                                className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                              >
                                Desactivar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onReactivar(libro)}
                              className="rounded-lg border border-green-200 bg-white px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-50"
                            >
                              Reactivar
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
