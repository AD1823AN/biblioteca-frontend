
import { useMemo, useState } from 'react'

import type { Prestamo } from '../../../types/prestamos.types'

interface BuscarPrestamoProps {
  prestamos: Prestamo[]
  onSeleccionar: (prestamo: Prestamo) => void
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export default function BuscarPrestamo({
  prestamos,
  onSeleccionar,
}: BuscarPrestamoProps) {
  const [busqueda, setBusqueda] = useState('')

  const prestamosPendientes = useMemo(
    () =>
      prestamos.filter(
        (prestamo) =>
          prestamo.estado === 'Prestado' ||
          prestamo.estado === 'Vencido',
      ),
    [prestamos],
  )

  const resultados = useMemo(() => {
    const texto = normalizarTexto(busqueda)

    if (texto.length < 2) return []

    return prestamosPendientes
      .filter((prestamo) => {
        const campos = [
          prestamo.usuario.nombreCompleto,
          prestamo.usuario.matricula,
          prestamo.tituloMaterial,
          prestamo.codigoEjemplar ?? '',
        ]

        return campos.some((campo) =>
          normalizarTexto(campo).includes(texto),
        )
      })
      .slice(0, 10)
  }, [busqueda, prestamosPendientes])

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Buscar préstamo
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Busca por matrícula, nombre, título o código del ejemplar.
        </p>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <svg
            className="h-5 w-5 text-gray-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
        </div>

        <input
          type="text"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Escribe al menos 2 caracteres..."
          className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {busqueda.trim().length >= 2 && (
        <div className="mt-3 overflow-hidden rounded-lg border border-gray-200">
          {resultados.length > 0 ? (
            resultados.map((prestamo) => (
              <button
                key={prestamo.id}
                type="button"
                onClick={() => {
                  onSeleccionar(prestamo)
                  setBusqueda('')
                }}
                className="flex w-full flex-col gap-2 border-b border-gray-100 p-4 text-left transition last:border-b-0 hover:bg-blue-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {prestamo.tituloMaterial}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {prestamo.usuario.nombreCompleto}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Matrícula: {prestamo.usuario.matricula}
                    {' · '}
                    Ejemplar: {prestamo.codigoEjemplar || 'Sin ejemplar'}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Fecha límite:{' '}
                    {prestamo.fechaDevolucionEsperada}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                    prestamo.estado === 'Vencido'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {prestamo.estado}
                </span>
              </button>
            ))
          ) : (
            <p className="p-5 text-center text-sm text-gray-500">
              No se encontraron préstamos pendientes con esa búsqueda.
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <span>Préstamos pendientes de devolución</span>
        <strong className="text-gray-700">
          {prestamosPendientes.length}
        </strong>
      </div>
    </section>
  )
}
