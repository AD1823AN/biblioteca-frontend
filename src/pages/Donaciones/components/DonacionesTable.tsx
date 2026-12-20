
import { Eye, Pencil } from 'lucide-react'

import type { Donacion } from '../../../types/donaciones.types'

import { useAuth } from '../../../context/AuthContext'

interface DonacionesTableProps {
  donaciones: Donacion[]
  onConsultar: (donacion: Donacion) => void
  onEditar: (donacion: Donacion) => void
}

export default function DonacionesTable({
  donaciones,
  onConsultar,
  onEditar,
}: DonacionesTableProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeEditar =
    esAdmin || tienePermiso('donaciones', 'editar')

  if (donaciones.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#E9B8C8] bg-white p-10 text-center shadow-sm">
        <p className="font-semibold text-gray-700">
          Todavía no hay donaciones registradas.
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Cuando registres una donación, aparecerá en este apartado.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#B8D0E3] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-[#F4F7F2] text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Nº</th>
              <th className="px-4 py-3">Nombre del libro</th>
              <th className="px-4 py-3">Autor</th>
              <th className="px-4 py-3">ISBN</th>
              <th className="px-4 py-3">Clave</th>
              <th className="px-4 py-3">Cantidad</th>
              <th className="px-4 py-3">Fecha de ingreso</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {donaciones.map((donacion) => {
              const autores = (donacion.autores ?? [])
                .map((autor) => autor.nombre.trim())
                .filter(Boolean)
                .join(', ')

              return (
                <tr
                  key={donacion.id}
                  className="hover:bg-gray-50"
                >
                  <td className="px-4 py-3">
                    {donacion.numero || '—'}
                  </td>

                  <td className="px-4 py-3 font-medium text-gray-800">
                    {donacion.nombreLibro}
                  </td>

                  <td className="max-w-[220px] px-4 py-3">
                    <span className="line-clamp-2">
                      {autores || '—'}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    {donacion.isbn || '—'}
                  </td>

                  <td className="px-4 py-3">
                    {donacion.clave || '—'}
                  </td>

                  <td className="px-4 py-3">
                    {donacion.cantidadRecibida}
                  </td>

                  <td className="px-4 py-3">
                    {donacion.fechaIngreso || '—'}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onConsultar(donacion)}
                        className="inline-flex items-center gap-1 font-semibold text-[#193C2A] hover:underline"
                      >
                        <Eye size={15} />
                        Consultar
                      </button>

                      {puedeEditar && (
                        <button
                          type="button"
                          onClick={() => onEditar(donacion)}
                          className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                        >
                          <Pencil size={15} />
                          Editar
                        </button>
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
