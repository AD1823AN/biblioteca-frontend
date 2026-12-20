
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

import type { Prestamo } from '../../../types/prestamos.types'
import { useAuth } from '../../../context/AuthContext'

interface PrestamosTableProps {
  prestamos: Prestamo[]
  onConsultar: (prestamo: Prestamo) => void
  onDevolver: (prestamo: Prestamo) => void
  onEditar: (prestamo: Prestamo) => void
}

type FiltroFecha = 'hoy' | 'semana' | 'mes' | 'todo' | 'personalizado'

const REGISTROS_POR_PAGINA = 10

function obtenerFechaLocal(): string {
  const fecha = new Date()

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    String(fecha.getDate()).padStart(2, '0'),
  ].join('-')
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

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    String(fecha.getDate()).padStart(2, '0'),
  ].join('-')
}

export default function PrestamosTable({
  prestamos,
  onConsultar,
  onDevolver,
  onEditar,
}: PrestamosTableProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeVisualizar =
    esAdmin || tienePermiso('prestamos', 'visualizar')

  const puedeEditar =
    esAdmin || tienePermiso('prestamos', 'editar')

  const puedeRegistrarDevolucion =
    esAdmin || tienePermiso('devoluciones', 'registrar')

  const [busqueda, setBusqueda] = useState('')
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('todo')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const prestamosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim()
    const hoy = obtenerFechaLocal()
    const inicioSemana = obtenerInicioSemana()
    const inicioMes = `${hoy.substring(0, 7)}-01`

    return prestamos.filter((prestamo) => {
      const fechaPrestamo = normalizarFecha(prestamo.fechaPrestamo)

      const coincideBusqueda =
        !termino ||
        [
          prestamo.usuario?.nombreCompleto,
          prestamo.usuario?.matricula,
          prestamo.tituloMaterial,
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
  }, [prestamos, busqueda, filtroFecha, fechaInicio, fechaFin])

  const totalPaginas = Math.max(
    1,
    Math.ceil(prestamosFiltrados.length / REGISTROS_POR_PAGINA),
  )

  const prestamosPaginados = prestamosFiltrados.slice(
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

  function consultarPrestamo(prestamo: Prestamo) {
    if (!puedeVisualizar) return
    onConsultar(prestamo)
  }

  function editarPrestamo(prestamo: Prestamo) {
    if (!puedeEditar) return
    onEditar(prestamo)
  }

  function devolverPrestamo(prestamo: Prestamo) {
    if (!puedeRegistrarDevolucion) return
    onDevolver(prestamo)
  }

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    filtroFecha !== 'todo' ||
    fechaInicio !== '' ||
    fechaFin !== ''

  if (!puedeVisualizar) {
    return (
      <section className="rounded-2xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
        <CalendarDays
          size={36}
          className="mx-auto mb-3 text-[#8EAA91]"
        />

        <h3 className="font-semibold text-[#193C2A]">
          Acceso no autorizado
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          No tienes permiso para consultar los préstamos.
          Solicita autorización al administrador del sistema.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      {/* FILTROS */}
      <div className="rounded-2xl border border-[#D8DED8] bg-white p-4 shadow-sm md:p-5">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={20} className="text-[#285B43]" />
          <h3 className="font-semibold text-[#193C2A]">
            Buscar y filtrar préstamos activos
          </h3>
        </div>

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

        <div className="flex flex-wrap gap-2">
          {[
            { valor: 'hoy', etiqueta: 'Hoy' },
            { valor: 'semana', etiqueta: 'Esta semana' },
            { valor: 'mes', etiqueta: 'Este mes' },
            { valor: 'todo', etiqueta: 'Todos' },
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
          <strong className="text-[#193C2A]">
            {prestamosPaginados.length}
          </strong>{' '}
          de{' '}
          <strong className="text-[#193C2A]">
            {prestamosFiltrados.length}
          </strong>{' '}
          préstamos activos.
        </p>

        <p className="text-xs text-gray-500">
          Página {paginaActual} de {totalPaginas}
        </p>
      </div>

      {/* TABLA */}
      <div className="overflow-x-auto rounded-xl border border-[#D8DED8] bg-white shadow-sm">
        {prestamosPaginados.length === 0 ? (
          <div className="p-8 text-center">
            <CalendarDays
              size={32}
              className="mx-auto mb-3 text-[#8EAA91]"
            />

            <p className="font-semibold text-[#35413A]">
              No se encontraron préstamos activos.
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Prueba cambiando las fechas o el término de búsqueda.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-[#35413A] text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Usuario</th>
                <th className="px-4 py-3 font-semibold">Matrícula</th>
                <th className="px-4 py-3 font-semibold">Material</th>
                <th className="px-4 py-3 font-semibold">Ejemplar</th>
                <th className="px-4 py-3 font-semibold">Préstamo</th>
                <th className="px-4 py-3 font-semibold">Devolución esperada</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 font-semibold">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E9E3]">
              {prestamosPaginados.map((prestamo, indice) => (
                <tr
                  key={prestamo.id}
                  className={`transition hover:bg-[#E9EEE8] ${
                    indice % 2 === 0 ? 'bg-white' : 'bg-[#F4F6F3]'
                  }`}
                >
                  <td className="px-4 py-3 font-medium text-[#35413A]">
                    {prestamo.usuario.nombreCompleto}
                  </td>

                  <td className="px-4 py-3 text-gray-600">
                    {prestamo.usuario.matricula}
                  </td>

                  <td className="px-4 py-3 text-gray-700">
                    {prestamo.tituloMaterial}
                  </td>

                  <td className="px-4 py-3 text-gray-600">
                    {prestamo.codigoEjemplar || 'Sin ejemplar'}
                  </td>

                  <td className="px-4 py-3 text-gray-600">
                    {prestamo.fechaPrestamo}
                  </td>

                  <td className="px-4 py-3 text-gray-600">
                    {prestamo.fechaDevolucionEsperada}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        prestamo.estado === 'Vencido'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {prestamo.estado}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => consultarPrestamo(prestamo)}
                        className="rounded-md bg-[#E8EDF3] px-3 py-1.5 text-[#315783] transition hover:bg-[#D8E2ED]"
                      >
                        Ver
                      </button>

                      {puedeEditar && (
                        <button
                          type="button"
                          onClick={() => editarPrestamo(prestamo)}
                          className="rounded-md bg-[#F5E8CC] px-3 py-1.5 text-[#8A5B12] transition hover:bg-[#EEDDB8]"
                        >
                          Editar
                        </button>
                      )}

                      {puedeRegistrarDevolucion && (
                        <button
                          type="button"
                          onClick={() => devolverPrestamo(prestamo)}
                          className="rounded-md bg-[#DCEEDC] px-3 py-1.5 text-[#285B43] transition hover:bg-[#CBE5CB]"
                        >
                          Devolver
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINACIÓN */}
      {prestamosFiltrados.length > REGISTROS_POR_PAGINA && (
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
