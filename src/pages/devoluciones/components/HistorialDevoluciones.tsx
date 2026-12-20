
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

import type {
  Devolucion,
  Renovacion,
} from '../../../types/devoluciones.types'

interface HistorialDevolucionesProps {
  devoluciones: Devolucion[]
  renovaciones: Renovacion[]
}

type FiltroFecha =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todo'
  | 'personalizado'

interface Movimiento {
  id: string
  tipo: string
  usuario: string
  matricula: string
  material: string
  fecha: string
  responsable: string
  detalle: string
}

function obtenerFechaActual(): string {
  const fecha = new Date()

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function normalizarFecha(fecha?: string): string {
  if (!fecha) return ''

  const valor = fecha.trim()

  if (!valor) return ''

  // Formato dd/mm/yyyy
  if (valor.includes('/')) {
    const partes = valor.split('/')

    if (partes.length === 3) {
      const [dia, mes, anio] = partes

      return `${anio.padStart(4, '20')}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
    }
  }

  // Formato YYYY-MM-DD o ISO
  if (/^\d{4}-\d{2}-\d{2}/.test(valor)) {
    return valor.slice(0, 10)
  }

  return ''
}

function formatearFecha(fecha: string): string {
  const fechaNormalizada = normalizarFecha(fecha)

  if (!fechaNormalizada) return fecha || 'Sin fecha'

  const [anio, mes, dia] = fechaNormalizada.split('-')

  return `${dia}/${mes}/${anio}`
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

function obtenerInicioMes(): string {
  const fecha = new Date()

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')

  return `${anio}-${mes}-01`
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export default function HistorialDevoluciones({
  devoluciones,
  renovaciones,
}: HistorialDevolucionesProps) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroFecha, setFiltroFecha] =
    useState<FiltroFecha>('todo')

  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const registrosPorPagina = 10

  // --------------------------------------------------
  // UNIFICAR DEVOLUCIONES Y RENOVACIONES
  // --------------------------------------------------

  const movimientos = useMemo<Movimiento[]>(() => {
    return [
      ...devoluciones.map((item) => ({
        id: `D-${item.id}`,
        tipo: 'Devolución',
        usuario: item.nombreUsuario,
        matricula: item.matricula,
        material: item.tituloMaterial,
        fecha: item.fechaDevolucion,
        responsable: item.responsable,
        detalle: `Estado físico: ${item.estadoFisicoDevolucion}`,
      })),

      ...renovaciones.map((item) => ({
        id: `R-${item.id}`,
        tipo: 'Renovación',
        usuario: item.nombreUsuario,
        matricula: item.matricula,
        material: item.tituloMaterial,
        fecha: item.fechaRenovacion,
        responsable: item.responsable,
        detalle: `Nueva fecha de devolución: ${formatearFecha(
          item.nuevaFechaDevolucion,
        )}`,
      })),
    ].sort((a, b) =>
      normalizarFecha(b.fecha).localeCompare(
        normalizarFecha(a.fecha),
      ),
    )
  }, [devoluciones, renovaciones])

  // --------------------------------------------------
  // FILTRAR MOVIMIENTOS
  // --------------------------------------------------

  const movimientosFiltrados = useMemo(() => {
    const hoy = obtenerFechaActual()
    const inicioSemana = obtenerInicioSemana()
    const inicioMes = obtenerInicioMes()
    const texto = normalizarTexto(busqueda)

    return movimientos.filter((movimiento) => {
      const fechaMovimiento = normalizarFecha(movimiento.fecha)

      let coincideFecha = true

      if (filtroFecha === 'hoy') {
        coincideFecha = fechaMovimiento === hoy
      }

      if (filtroFecha === 'semana') {
        coincideFecha =
          fechaMovimiento >= inicioSemana &&
          fechaMovimiento <= hoy
      }

      if (filtroFecha === 'mes') {
        coincideFecha =
          fechaMovimiento >= inicioMes &&
          fechaMovimiento <= hoy
      }

      if (filtroFecha === 'personalizado') {
        if (!fechaInicio || !fechaFin || fechaInicio > fechaFin) {
          coincideFecha = false
        } else {
          coincideFecha =
            fechaMovimiento >= fechaInicio &&
            fechaMovimiento <= fechaFin
        }
      }

      if (!coincideFecha) return false

      if (!texto) return true

      const campos = [
        movimiento.tipo,
        movimiento.usuario,
        movimiento.matricula,
        movimiento.material,
        movimiento.responsable,
        movimiento.detalle,
      ]

      return campos.some((campo) =>
        normalizarTexto(campo ?? '').includes(texto),
      )
    })
  }, [
    movimientos,
    busqueda,
    filtroFecha,
    fechaInicio,
    fechaFin,
  ])

  // --------------------------------------------------
  // PAGINACIÓN
  // --------------------------------------------------

  const totalPaginas = Math.max(
    1,
    Math.ceil(movimientosFiltrados.length / registrosPorPagina),
  )

  const movimientosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * registrosPorPagina

    return movimientosFiltrados.slice(
      inicio,
      inicio + registrosPorPagina,
    )
  }, [movimientosFiltrados, paginaActual])

  useEffect(() => {
    setPaginaActual(1)
  }, [busqueda, filtroFecha, fechaInicio, fechaFin])

  useEffect(() => {
    if (paginaActual > totalPaginas) {
      setPaginaActual(totalPaginas)
    }
  }, [paginaActual, totalPaginas])

  // --------------------------------------------------
  // LIMPIAR FILTROS
  // --------------------------------------------------

  function limpiarFiltros() {
    setBusqueda('')
    setFiltroFecha('todo')
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  const primerRegistro =
    movimientosFiltrados.length === 0
      ? 0
      : (paginaActual - 1) * registrosPorPagina + 1

  const ultimoRegistro = Math.min(
    paginaActual * registrosPorPagina,
    movimientosFiltrados.length,
  )

  // --------------------------------------------------
  // INTERFAZ
  // --------------------------------------------------

  return (
    <div className="space-y-4">

      {/* FILTROS */}

      <section className="rounded-xl border border-[#D8DED8] bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-[#E3EDE4] p-2 text-[#285B43]">
            <CalendarDays size={19} />
          </div>

          <div>
            <h3 className="font-semibold text-[#244A35]">
              Filtros del historial
            </h3>

            <p className="text-xs text-gray-500">
              Consulta las devoluciones y renovaciones por fecha.
            </p>
          </div>
        </div>

        {/* BUSCADOR */}

        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar usuario, matrícula, material, responsable o movimiento..."
            className="w-full rounded-lg border border-[#CBD5CB] bg-[#FAFBF9] py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#548B63] focus:ring-2 focus:ring-[#548B63]/20"
          />
        </div>

        {/* FILTROS RÁPIDOS */}

        <div className="flex flex-wrap gap-2">
          {[
            { valor: 'hoy', texto: 'Hoy' },
            { valor: 'semana', texto: 'Esta semana' },
            { valor: 'mes', texto: 'Este mes' },
            { valor: 'todo', texto: 'Todo el historial' },
            { valor: 'personalizado', texto: 'Personalizado' },
          ].map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() =>
                setFiltroFecha(opcion.valor as FiltroFecha)
              }
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                filtroFecha === opcion.valor
                  ? 'border-[#285B43] bg-[#285B43] text-white shadow-sm'
                  : 'border-[#CBD5CB] bg-white text-[#405448] hover:border-[#548B63] hover:bg-[#E8EEE7]'
              }`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>

        {/* FECHAS PERSONALIZADAS */}

        {filtroFecha === 'personalizado' && (
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#D8DED8] bg-[#F4F6F3] p-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fechaInicioHistorialDevoluciones"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Fecha inicial
              </label>

              <input
                id="fechaInicioHistorialDevoluciones"
                type="date"
                value={fechaInicio}
                max={fechaFin || obtenerFechaActual()}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5CB] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#548B63] focus:ring-2 focus:ring-[#548B63]/20"
              />
            </div>

            <div>
              <label
                htmlFor="fechaFinHistorialDevoluciones"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Fecha final
              </label>

              <input
                id="fechaFinHistorialDevoluciones"
                type="date"
                value={fechaFin}
                min={fechaInicio || undefined}
                max={obtenerFechaActual()}
                onChange={(e) => setFechaFin(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5CB] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#548B63] focus:ring-2 focus:ring-[#548B63]/20"
              />
            </div>

            {fechaInicio && fechaFin && fechaInicio > fechaFin && (
              <p className="text-sm font-medium text-red-600 sm:col-span-2">
                La fecha inicial no puede ser posterior a la fecha final.
              </p>
            )}
          </div>
        )}

        {/* CONTADOR Y LIMPIAR */}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E7E1] pt-4">
          <p className="text-sm text-gray-600">
            Se encontraron{' '}
            <span className="font-bold text-[#285B43]">
              {movimientosFiltrados.length}
            </span>{' '}
            movimiento(s).
          </p>

          <button
            type="button"
            onClick={limpiarFiltros}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5CB] bg-white px-3 py-2 text-sm font-semibold text-gray-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
          >
            <X size={16} />
            Limpiar filtros
          </button>
        </div>
      </section>

      {/* TABLA */}

      <div className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
        {movimientosFiltrados.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarDays
              size={34}
              className="mx-auto mb-3 text-gray-300"
            />

            <p className="font-semibold text-gray-700">
              No hay movimientos para mostrar.
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Las devoluciones y renovaciones que coincidan con los filtros aparecerán aquí.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#35413A] text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      Movimiento
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Usuario
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Material
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Fecha
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Detalle
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Responsable
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {movimientosPaginados.map((movimiento, indice) => (
                    <tr
                      key={movimiento.id}
                      className={`border-b border-[#D8DED8] last:border-0 ${
                        indice % 2 === 0 ? 'bg-white' : 'bg-[#F4F6F3]'
                      } hover:bg-[#E9EEE8]`}
                    >
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                            movimiento.tipo === 'Devolución'
                              ? 'bg-[#DCEFE0] text-[#24613A]'
                              : 'bg-[#DCE9F8] text-[#244A70]'
                          }`}
                        >
                          {movimiento.tipo}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800">
                          {movimiento.usuario}
                        </p>

                        <p className="text-xs text-gray-500">
                          {movimiento.matricula}
                        </p>
                      </td>

                      <td className="max-w-[240px] px-4 py-3 text-gray-700">
                        <span className="block truncate">
                          {movimiento.material}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                        {formatearFecha(movimiento.fecha)}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {movimiento.detalle}
                      </td>

                      <td className="px-4 py-3 text-gray-700">
                        {movimiento.responsable}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINACIÓN */}

            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#D8DED8] bg-[#FAFBF9] px-4 py-3 sm:flex-row">
              <p className="text-sm text-gray-600">
                Mostrando{' '}
                <span className="font-semibold text-gray-800">
                  {primerRegistro}–{ultimoRegistro}
                </span>{' '}
                de{' '}
                <span className="font-semibold text-gray-800">
                  {movimientosFiltrados.length}
                </span>{' '}
                movimientos
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPaginaActual((pagina) => Math.max(1, pagina - 1))
                  }
                  disabled={paginaActual === 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5CB] bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-[#E8EEE7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Anterior
                </button>

                <span className="rounded-lg bg-[#285B43] px-3 py-2 text-sm font-bold text-white">
                  {paginaActual} / {totalPaginas}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPaginaActual((pagina) =>
                      Math.min(totalPaginas, pagina + 1),
                    )
                  }
                  disabled={paginaActual === totalPaginas}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5CB] bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-[#E8EEE7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
