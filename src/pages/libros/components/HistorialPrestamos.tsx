
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

import type { Prestamo } from '../../../types/prestamos.types'
import type { HistorialPrestamo } from '../../../types/libros.types'

type RegistroHistorial = Prestamo | HistorialPrestamo

interface HistorialPrestamosProps {
  prestamos?: RegistroHistorial[]
  onConsultar?: (prestamo: Prestamo) => void
  onEditar?: (prestamo: Prestamo) => void
}

type FiltroFecha = 'hoy' | 'semana' | 'mes' | 'todo' | 'personalizado'

const REGISTROS_POR_PAGINA = 10

function esPrestamoCompleto(
  registro: RegistroHistorial,
): registro is Prestamo {
  return 'usuario' in registro
}

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function normalizarFecha(fecha?: string): string {
  if (!fecha) return ''

  const valor = fecha.trim()

  if (/^\d{4}-\d{2}-\d{2}/.test(valor)) {
    return valor.substring(0, 10)
  }

  const partes = valor.split('/')

  if (partes.length === 3) {
    const [dia, mes, anio] = partes
    const anioCompleto = anio.length === 2 ? `20${anio}` : anio

    return `${anioCompleto}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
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

export default function HistorialPrestamos({
  prestamos = [],
  onConsultar,
  onEditar,
}: HistorialPrestamosProps) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('todo')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const historialSeguro = Array.isArray(prestamos) ? prestamos : []

  const historialFiltrado = useMemo(() => {
    const termino = busqueda.toLowerCase().trim()
    const hoy = obtenerFechaLocal()
    const inicioSemana = obtenerInicioSemana()
    const inicioMes = `${hoy.substring(0, 7)}-01`

    return historialSeguro.filter((prestamo) => {
      const fechaPrestamo = normalizarFecha(prestamo.fechaPrestamo)

      const nombreUsuario = esPrestamoCompleto(prestamo)
        ? prestamo.usuario?.nombreCompleto
        : prestamo.nombreUsuario

      const matricula = esPrestamoCompleto(prestamo)
        ? prestamo.usuario?.matricula
        : prestamo.matricula

      const tituloMaterial = esPrestamoCompleto(prestamo)
        ? prestamo.tituloMaterial
        : 'Material actual'

      const coincideBusqueda =
        !termino ||
        [
          nombreUsuario,
          matricula,
          tituloMaterial,
          prestamo.codigoEjemplar,
          prestamo.estado,
        ].some((valor) =>
          String(valor ?? '').toLowerCase().includes(termino),
        )

      let coincideFecha = true

      switch (filtroFecha) {
        case 'hoy':
          coincideFecha = fechaPrestamo === hoy
          break

        case 'semana':
          coincideFecha =
            fechaPrestamo >= inicioSemana &&
            fechaPrestamo <= hoy
          break

        case 'mes':
          coincideFecha =
            fechaPrestamo >= inicioMes &&
            fechaPrestamo <= hoy
          break

        case 'personalizado':
          coincideFecha =
            Boolean(fechaPrestamo) &&
            (!fechaInicio || fechaPrestamo >= fechaInicio) &&
            (!fechaFin || fechaPrestamo <= fechaFin)
          break

        case 'todo':
        default:
          coincideFecha = true
          break
      }

      return coincideBusqueda && coincideFecha
    })
  }, [
    historialSeguro,
    busqueda,
    filtroFecha,
    fechaInicio,
    fechaFin,
  ])

  const totalPaginas = Math.max(
    1,
    Math.ceil(historialFiltrado.length / REGISTROS_POR_PAGINA),
  )

  const historialPaginado = historialFiltrado.slice(
    (paginaActual - 1) * REGISTROS_POR_PAGINA,
    paginaActual * REGISTROS_POR_PAGINA,
  )

  useEffect(() => {
    setPaginaActual(1)
  }, [busqueda, filtroFecha, fechaInicio, fechaFin])

  useEffect(() => {
    if (paginaActual > totalPaginas) {
      setPaginaActual(totalPaginas)
    }
  }, [paginaActual, totalPaginas])

  function limpiarFiltros() {
    setBusqueda('')
    setFiltroFecha('todo')
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    filtroFecha !== 'todo' ||
    fechaInicio !== '' ||
    fechaFin !== ''

  const mostrarAcciones = Boolean(onConsultar || onEditar)

  return (
    <section className="space-y-4">

      {/* FILTROS */}
      <div className="rounded-2xl border border-[#D8DED8] bg-white p-4 shadow-sm md:p-5">

        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={20} className="text-[#285B43]" />

          <h3 className="font-semibold text-[#193C2A]">
            Buscar y filtrar historial
          </h3>
        </div>

        {/* BUSCADOR */}
        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar por usuario, matrícula, material o ejemplar..."
            className="w-full rounded-xl border border-[#D8DED8] bg-[#FAFBF9] py-3 pl-10 pr-4 text-sm text-[#35413A] outline-none transition placeholder:text-gray-400 focus:border-[#285B43] focus:ring-2 focus:ring-[#285B43]/10"
          />
        </div>

        {/* FILTROS RÁPIDOS */}
        <div className="flex flex-wrap gap-2">
          {[
            { valor: 'hoy', etiqueta: 'Hoy' },
            { valor: 'semana', etiqueta: 'Esta semana' },
            { valor: 'mes', etiqueta: 'Este mes' },
            { valor: 'todo', etiqueta: 'Todo el historial' },
            { valor: 'personalizado', etiqueta: 'Personalizado' },
          ].map((filtro) => (
            <button
              key={filtro.valor}
              type="button"
              onClick={() => setFiltroFecha(filtro.valor as FiltroFecha)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                filtroFecha === filtro.valor
                  ? 'border-[#285B43] bg-[#285B43] text-white shadow-sm'
                  : 'border-[#D8DED8] bg-[#F4F6F3] text-[#435047] hover:border-[#8EAA91] hover:bg-[#E9EEE8]'
              }`}
            >
              {filtro.etiqueta}
            </button>
          ))}
        </div>

        {/* RANGO PERSONALIZADO */}
        {filtroFecha === 'personalizado' && (
          <div className="mt-4 grid gap-3 rounded-xl border border-[#D8DED8] bg-[#F7F9F6] p-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#35413A]">
                Fecha inicial
              </label>

              <input
                type="date"
                value={fechaInicio}
                max={fechaFin || undefined}
                onChange={(evento) => setFechaInicio(evento.target.value)}
                className="w-full rounded-lg border border-[#D8DED8] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#285B43] focus:ring-2 focus:ring-[#285B43]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#35413A]">
                Fecha final
              </label>

              <input
                type="date"
                value={fechaFin}
                min={fechaInicio || undefined}
                onChange={(evento) => setFechaFin(evento.target.value)}
                className="w-full rounded-lg border border-[#D8DED8] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#285B43] focus:ring-2 focus:ring-[#285B43]/10"
              />
            </div>
          </div>
        )}

        {/* LIMPIAR */}
        {hayFiltrosActivos && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={limpiarFiltros}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#285B43] transition hover:bg-[#E9EEE8]"
            >
              <X size={16} />
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* CONTADOR */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-600">
          Mostrando{' '}
          <span className="font-semibold text-[#193C2A]">
            {historialPaginado.length}
          </span>{' '}
          de{' '}
          <span className="font-semibold text-[#193C2A]">
            {historialFiltrado.length}
          </span>{' '}
          préstamos encontrados.
        </p>

        <p className="text-xs text-gray-500">
          Página {paginaActual} de {totalPaginas}
        </p>
      </div>

      {/* TABLA */}
      <div className="overflow-x-auto rounded-xl border border-[#D8DED8] bg-white shadow-sm">
        {historialPaginado.length === 0 ? (
          <div className="p-8 text-center">
            <CalendarDays
              size={32}
              className="mx-auto mb-3 text-[#8EAA91]"
            />

            <p className="font-semibold text-[#35413A]">
              No se encontraron préstamos.
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Prueba cambiando las fechas o el término de búsqueda.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-[#35413A] text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Usuario</th>
                <th className="px-4 py-3 font-semibold">Matrícula</th>
                <th className="px-4 py-3 font-semibold">Material</th>
                <th className="px-4 py-3 font-semibold">Ejemplar</th>
                <th className="px-4 py-3 font-semibold">Fecha préstamo</th>
                <th className="px-4 py-3 font-semibold">Fecha devolución</th>
                <th className="px-4 py-3 font-semibold">Estado</th>

                {mostrarAcciones && (
                  <th className="px-4 py-3 font-semibold">Acciones</th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E9E3]">
              {historialPaginado.map((prestamo, indice) => {
                const esCompleto = esPrestamoCompleto(prestamo)

                const nombreUsuario = esCompleto
                  ? prestamo.usuario?.nombreCompleto
                  : prestamo.nombreUsuario

                const matricula = esCompleto
                  ? prestamo.usuario?.matricula
                  : prestamo.matricula

                const tituloMaterial = esCompleto
                  ? prestamo.tituloMaterial
                  : 'Material actual'

                return (
                  <tr
                    key={prestamo.id}
                    className={`transition hover:bg-[#E9EEE8] ${
                      indice % 2 === 0 ? 'bg-white' : 'bg-[#F4F6F3]'
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-[#35413A]">
                      {nombreUsuario || 'Sin usuario'}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {matricula || 'Sin matrícula'}
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {tituloMaterial}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {prestamo.codigoEjemplar || 'Sin ejemplar registrado'}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {prestamo.fechaPrestamo}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {prestamo.fechaDevolucionReal ?? 'Sin devolución'}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          prestamo.estado === 'Prestado'
                            ? 'bg-blue-100 text-blue-700'
                            : prestamo.estado === 'Devuelto'
                              ? 'bg-green-100 text-green-700'
                              : prestamo.estado === 'Vencido'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {prestamo.estado}
                      </span>
                    </td>

                    {mostrarAcciones && (
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-3">
                          {onConsultar && esCompleto && (
                            <button
                              type="button"
                              onClick={() => onConsultar(prestamo)}
                              className="font-medium text-[#315783] hover:underline"
                            >
                              Consultar
                            </button>
                          )}

                          {onEditar && esCompleto && (
                            <button
                              type="button"
                              onClick={() => onEditar(prestamo)}
                              className="font-medium text-[#A16B18] hover:underline"
                            >
                              Editar
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINACIÓN */}
      {historialFiltrado.length > REGISTROS_POR_PAGINA && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8DED8] bg-white p-3 shadow-sm">
          <p className="text-sm text-gray-500">
            Página {paginaActual} de {totalPaginas}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual((pagina) => pagina - 1)}
              className="flex items-center gap-1 rounded-lg border border-[#D8DED8] px-3 py-2 text-sm font-medium text-[#35413A] transition hover:bg-[#E9EEE8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Anterior
            </button>

            <button
              type="button"
              disabled={paginaActual === totalPaginas}
              onClick={() => setPaginaActual((pagina) => pagina + 1)}
              className="flex items-center gap-1 rounded-lg border border-[#D8DED8] px-3 py-2 text-sm font-medium text-[#35413A] transition hover:bg-[#E9EEE8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Siguiente
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
