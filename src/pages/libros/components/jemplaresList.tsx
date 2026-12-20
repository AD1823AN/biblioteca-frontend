
import type { Ejemplar } from '../../../types/libros.types'

interface EjemplaresListProps {
  ejemplares?: Ejemplar[]
}

export default function EjemplaresList({
  ejemplares = [],
}: EjemplaresListProps) {
  const disponibles = ejemplares.filter(
    (ejemplar) => ejemplar.estado === 'Disponible',
  ).length

  const prestados = ejemplares.filter(
    (ejemplar) => ejemplar.estado === 'Prestado',
  ).length

  const otros = ejemplares.length - disponibles - prestados

  function colorEstado(estado: Ejemplar['estado']) {
    switch (estado) {
      case 'Disponible':
        return 'bg-green-100 text-green-700'
      case 'Prestado':
        return 'bg-blue-100 text-blue-700'
      case 'En reparación':
        return 'bg-amber-100 text-amber-700'
      case 'Extraviado':
        return 'bg-red-100 text-red-700'
      case 'Dado de baja':
        return 'bg-gray-200 text-gray-700'
      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-gray-800">
          Ejemplares físicos
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Copias individuales registradas para este material.
        </p>
      </div>

      {/* RESUMEN */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-3">
          <p className="text-xs text-gray-500">Total</p>
          <p className="mt-1 text-xl font-bold text-gray-800">
            {ejemplares.length}
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-green-50 p-3">
          <p className="text-xs text-green-700">Disponibles</p>
          <p className="mt-1 text-xl font-bold text-green-700">
            {disponibles}
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
          <p className="text-xs text-blue-700">Prestados</p>
          <p className="mt-1 text-xl font-bold text-blue-700">
            {prestados}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Otros estados</p>
          <p className="mt-1 text-xl font-bold text-gray-700">
            {otros}
          </p>
        </div>
      </div>

      {/* TABLA DE EJEMPLARES */}
      {ejemplares.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-200 text-gray-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
              <path d="M4 5.5v16" />
              <path d="M8 7h8M8 11h8" />
            </svg>
          </div>

          <p className="mt-3 font-medium text-gray-700">
            No hay ejemplares registrados
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Los ejemplares físicos aparecerán aquí cuando se registren.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Código</th>
                <th className="px-4 py-3 font-semibold">Ubicación</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 font-semibold">Registro</th>
              </tr>
            </thead>

            <tbody>
              {ejemplares.map((ejemplar) => (
                <tr
                  key={ejemplar.id}
                  className="border-t border-gray-100 hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {ejemplar.codigo}
                  </td>

                  <td className="px-4 py-3 text-gray-600">
                    Pasillo {ejemplar.ubicacion.pasillo},
                    {' '}estante {ejemplar.ubicacion.estante},
                    {' '}nivel {ejemplar.ubicacion.nivel}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colorEstado(ejemplar.estado)}`}
                    >
                      {ejemplar.estado}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-gray-500">
                    {new Date(ejemplar.fechaRegistro).toLocaleDateString('es-MX')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
