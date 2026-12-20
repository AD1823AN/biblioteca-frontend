
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

import type { Devolucion } from '../../../types/devoluciones.types'

interface DevolucionesTableProps {
  devoluciones: Devolucion[]
}

type FiltroFecha =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todos'
  | 'personalizado'

const REGISTROS_POR_PAGINA = 10

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function normalizarFecha(fecha: string): string {
  if (!fecha) return ''

  const valor = fecha.trim()

  if (/^\d{4}-\d{2}-\d{2}/.test(valor)) {
    return valor.substring(0, 10)
  }

  const partes = valor.split('/')

  if (partes.length === 3) {
    const [dia, mes, anio] = partes

    if (anio.length === 4) {
      return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
    }
  }

  return ''
}

function obtenerInicioSemana(): string {
  const fecha = new Date()
  const diaSemana = fecha.getDay()
  const diferencia = diaSemana === 0 ? 6 : diaSemana - 1

  fecha.setDate(fecha.getDate() - diferencia)

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

export default function DevolucionesTable({
  devoluciones,
}: DevolucionesTableProps) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroFecha, setFiltroFecha] =
    useState<FiltroFecha>('todos')

  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const hoy = obtenerFechaLocal()

  const devolucionesFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()

    return devoluciones.filter((devolucion) => {
      const fecha = normalizarFecha(
        devolucion.fechaDevolucion,
      )

      const coincideBusqueda =
        !termino ||
        [
          devolucion.id,
          devolucion.nombreUsuario,
          devolucion.matricula,
          devolucion.tituloMaterial,
          devolucion.estadoFisicoDevolucion,
          devolucion.responsable,
        ].some((valor) =>
          String(valor ?? '')
            .toLowerCase()
            .includes(termino),
        )

      let coincideFecha = true

      if (filtroFecha === 'hoy') {
        coincideFecha = fecha === hoy
      }

      if (filtroFecha === 'semana') {
        coincideFecha =
          fecha >= obtenerInicioSemana() && fecha <= hoy
      }

      if (filtroFecha === 'mes') {
        coincideFecha =
          fecha !== '' && fecha.substring(0, 7) === hoy.substring(0, 7)
      }

      if (filtroFecha === 'personalizado') {
        coincideFecha =
          fecha !== '' &&
          (!fechaInicio || fecha >= fechaInicio) &&
          (!fechaFin || fecha <= fechaFin)
      }

      return coincideBusqueda && coincideFecha
    }).sort((a, b) =>
      normalizarFecha(b.fechaDevolucion).localeCompare(
        normalizarFecha(a.fechaDevolucion),
      ),
    )
  }, [
    devoluciones,
    busqueda,
    filtroFecha,
    fechaInicio,
    fechaFin,
    hoy,
  ])

  const totalPaginas = Math.ceil(
    devolucionesFiltradas.length / REGISTROS_POR_PAGINA,
  )

  const devolucionesPaginadas = devolucionesFiltradas.slice(
    (paginaActual - 1) * REGISTROS_POR_PAGINA,
    paginaActual * REGISTROS_POR_PAGINA,
  )

  useEffect(() => {
    setPaginaActual(1)
  }, [busqueda, filtroFecha, fechaInicio, fechaFin])

  useEffect(() => {
    if (paginaActual > Math.max(totalPaginas, 1)) {
      setPaginaActual(Math.max(totalPaginas, 1))
    }
  }, [paginaActual, totalPaginas])

  const limpiarFiltros = () => {
    setBusqueda('')
    setFiltroFecha('todos')
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  const hayFiltrosActivos =
    busqueda !== '' ||
    filtroFecha !== 'todos' ||
    fechaInicio !== '' ||
    fechaFin !== ''

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="rounded-xl border border-[#D8DED8] bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-semibold text-[#263D30]">
              Devoluciones registradas
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Consulta y filtra las devoluciones realizadas.
            </p>
          </div>

          <span className="rounded-lg bg-[#E3EDE4] px-3 py-2 text-sm font-semibold text-[#285B43]">
            {devolucionesFiltradas.length} de {devoluciones.length} registros
          </span>
        </div>

        {/* Búsqueda */}
        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por usuario, matrícula, material, ID..."
            className="w-full rounded-lg border border-[#D8DED8] bg-[#FAFBF9] py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#548C67] focus:ring-2 focus:ring-[#548C67]/20"
          />
        </div>

        {/* Filtros rápidos */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { valor: 'hoy', texto: 'Hoy' },
            { valor: 'semana', texto: 'Esta semana' },
            { valor: 'mes', texto: 'Este mes' },
            { valor: 'todos', texto: 'Todo' },
            { valor: 'personalizado', texto: 'Personalizado' },
          ].map((filtro) => (
            <button
              key={filtro.valor}
              type="button"
              onClick={() => {
                setFiltroFecha(filtro.valor as FiltroFecha)
                setPaginaActual(1)
              }}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                filtroFecha === filtro.valor
                  ? 'border-[#285B43] bg-[#285B43] text-white shadow-sm'
                  : 'border-[#D8DED8] bg-[#F4F6F3] text-[#435449] hover:border-[#8BA994] hover:bg-[#E3EDE4]'
              }`}
            >
              {filtro.texto}
            </button>
          ))}

          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="ml-auto inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[#9B493E] transition hover:bg-[#FCECE8]"
            >
              <X size={15} />
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Rango personalizado */}
        {filtroFecha === 'personalizado' && (
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#D8DED8] bg-[#F4F6F3] p-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#35483B]">
                <CalendarDays size={16} />
                Fecha inicial
              </label>

              <input
                type="date"
                value={fechaInicio}
                max={fechaFin || hoy}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="w-full rounded-lg border border-[#D8DED8] bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#548C67] focus:ring-2 focus:ring-[#548C67]/20"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#35483B]">
                <CalendarDays size={16} />
                Fecha final
              </label>

              <input
                type="date"
                value={fechaFin}
                min={fechaInicio || undefined}
                max={hoy}
                onChange={(e) => setFechaFin(e.target.value)}
                className="w-full rounded-lg border border-[#D8DED8] bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#548C67] focus:ring-2 focus:ring-[#548C67]/20"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tabla */}
      {devoluciones.length === 0 ? (
        <div className="rounded-xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
          <p className="font-medium text-gray-700">
            Todavía no hay devoluciones registradas.
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Las devoluciones realizadas aparecerán aquí.
          </p>
        </div>
      ) : devolucionesFiltradas.length === 0 ? (
        <div className="rounded-xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
          <Search className="mx-auto mb-3 text-gray-400" size={30} />
          <p className="font-medium text-gray-700">
            No se encontraron devoluciones.
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Intenta cambiar los filtros o el término de búsqueda.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#35413A] text-xs uppercase tracking-wide text-white">
                <tr>
                  <th className="px-4 py-3">ID devolución</th>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Material</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado físico</th>
                  <th className="px-4 py-3">Renovaciones</th>
                  <th className="px-4 py-3">Responsable</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#D8DED8]">
                {devolucionesPaginadas.map((devolucion, index) => (
                  <tr
                    key={devolucion.id}
                    className={`transition hover:bg-[#E9EEE8] ${
                      index % 2 === 0 ? 'bg-white' : 'bg-[#F4F6F3]'
                    }`}
                  >
                    <td className="px-4 py-3 font-semibold text-[#285B43]">
                      {devolucion.id}
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">
                        {devolucion.nombreUsuario}
                      </p>
                      <p className="text-xs text-gray-500">
                        {devolucion.matricula}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {devolucion.tituloMaterial}
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {devolucion.fechaDevolucion}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          devolucion.estadoFisicoDevolucion === 'Bueno'
                            ? 'bg-green-100 text-green-700'
                            : devolucion.estadoFisicoDevolucion === 'Regular'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {devolucion.estadoFisicoDevolucion}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {devolucion.renovacionesRealizadas}
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {devolucion.responsable}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          <div className="flex flex-col gap-3 border-t border-[#D8DED8] bg-[#FAFBF9] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-600">
              Mostrando{' '}
              <span className="font-semibold text-[#285B43]">
                {(paginaActual - 1) * REGISTROS_POR_PAGINA + 1}
              </span>
              {' '}a{' '}
              <span className="font-semibold text-[#285B43]">
                {Math.min(
                  paginaActual * REGISTROS_POR_PAGINA,
                  devolucionesFiltradas.length,
                )}
              </span>
              {' '}de{' '}
              <span className="font-semibold text-[#285B43]">
                {devolucionesFiltradas.length}
              </span>
              {' '}devoluciones
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual((pagina) => pagina - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8DED8] bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-[#E3EDE4] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Anterior
              </button>

              <span className="rounded-lg bg-[#E3EDE4] px-3 py-2 text-sm font-semibold text-[#285B43]">
                {paginaActual} / {totalPaginas}
              </span>

              <button
                type="button"
                disabled={paginaActual >= totalPaginas}
                onClick={() => setPaginaActual((pagina) => pagina + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8DED8] bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-[#E3EDE4] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Siguiente
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
