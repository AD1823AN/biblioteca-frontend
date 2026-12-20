
import { useEffect, useMemo, useState } from 'react'
import {
  HandHeart,
  BookOpen,
  Package,
  Search,
  Plus,
  X,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import type {
  Donacion,
  DatosDonacion,
} from '../../types/donaciones.types'

import {
  obtenerDonaciones,
  registrarDonacion,
  actualizarDonacion,
} from '../../services/donaciones.service'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import DonacionForm from './components/DonacionForm'
import DonacionesTable from './components/DonacionesTable'
import DonacionDetails from './components/DonacionDetails'

interface AlertaDonacion {
  type: AlertType
  title: string
  message: string
}

type FiltroFecha =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todo'
  | 'personalizado'

const REGISTROS_POR_PAGINA = 10

function convertirFechaLocal(fecha: unknown): Date | null {
  if (!fecha) return null

  if (fecha instanceof Date) {
    if (Number.isNaN(fecha.getTime())) return null

    return new Date(
      fecha.getFullYear(),
      fecha.getMonth(),
      fecha.getDate(),
    )
  }

  const valor = String(fecha).trim()

  if (!valor) return null

  const formatoISO = valor.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (formatoISO) {
    const resultado = new Date(
      Number(formatoISO[1]),
      Number(formatoISO[2]) - 1,
      Number(formatoISO[3]),
    )

    return Number.isNaN(resultado.getTime())
      ? null
      : resultado
  }

  const formatoLatino = valor.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
  )

  if (formatoLatino) {
    const resultado = new Date(
      Number(formatoLatino[3]),
      Number(formatoLatino[2]) - 1,
      Number(formatoLatino[1]),
    )

    return Number.isNaN(resultado.getTime())
      ? null
      : resultado
  }

  const fechaConvertida = new Date(valor)

  if (Number.isNaN(fechaConvertida.getTime())) {
    return null
  }

  return new Date(
    fechaConvertida.getFullYear(),
    fechaConvertida.getMonth(),
    fechaConvertida.getDate(),
  )
}

function obtenerInicioSemana(fecha: Date): Date {
  const inicio = new Date(fecha)
  const dia = inicio.getDay()

  inicio.setDate(
    inicio.getDate() - (dia === 0 ? 6 : dia - 1),
  )

  return inicio
}

export default function DonacionesPage() {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeVisualizar =
    esAdmin || tienePermiso('donaciones', 'visualizar')

  const puedeRegistrar =
    esAdmin || tienePermiso('donaciones', 'registrar')

  const puedeEditar =
    esAdmin || tienePermiso('donaciones', 'editar')

  const [donaciones, setDonaciones] = useState<Donacion[]>(
    () => obtenerDonaciones(),
  )

  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  const [donacionEnEdicion, setDonacionEnEdicion] =
    useState<Donacion | null>(null)

  const [donacionSeleccionada, setDonacionSeleccionada] =
    useState<Donacion | null>(null)

  const [busqueda, setBusqueda] = useState('')

  const [alertaDonacion, setAlertaDonacion] =
    useState<AlertaDonacion | null>(null)

  const [filtroFecha, setFiltroFecha] =
    useState<FiltroFecha>('todo')

  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')

  const [paginaActual, setPaginaActual] = useState(1)

  const {
    mostrarNotificacion: registrarNotificacion,
  } = useNotificaciones()

  // Cierra el formulario si se retira el permiso necesario.
  useEffect(() => {
    if (!mostrarFormulario) return

    if (donacionEnEdicion && !puedeEditar) {
      setMostrarFormulario(false)
      setDonacionEnEdicion(null)
      return
    }

    if (!donacionEnEdicion && !puedeRegistrar) {
      setMostrarFormulario(false)
      setDonacionEnEdicion(null)
    }
  }, [
    mostrarFormulario,
    donacionEnEdicion,
    puedeRegistrar,
    puedeEditar,
  ])

  // RESUMEN.
  const totalDonaciones = donaciones.length

  const totalEjemplares = donaciones.reduce(
    (total, donacion) =>
      total + (Number(donacion.cantidadRecibida) || 0),
    0,
  )

  const materialesDiferentes = new Set(
    donaciones.map((donacion) => donacion.idMaterial),
  ).size

  // FILTRADO POR BÚSQUEDA Y FECHA.
  const donacionesFiltradas = useMemo(() => {
    const termino = busqueda.toLowerCase().trim()

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    const inicioSemana = obtenerInicioSemana(hoy)

    const inicioMes = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      1,
    )

    const inicioPersonalizado = fechaInicio
      ? convertirFechaLocal(fechaInicio)
      : null

    const finPersonalizado = fechaFin
      ? convertirFechaLocal(fechaFin)
      : null

    return donaciones.filter((donacion) => {
      const autores = (donacion.autores ?? [])
        .map((autor) => autor.nombre ?? '')
        .join(' ')

      const valores = [
        donacion.nombreLibro,
        donacion.isbn,
        donacion.clave,
        donacion.numero,
        autores,
      ]

      const coincideBusqueda =
        !termino ||
        valores.some((valor) =>
          String(valor ?? '')
            .toLowerCase()
            .includes(termino),
        )

      if (!coincideBusqueda) return false

      if (filtroFecha === 'todo') {
        return true
      }

      const fechaDonacion = convertirFechaLocal(
        donacion.fechaRegistro,
      )

      if (!fechaDonacion) return false

      switch (filtroFecha) {
        case 'hoy':
          return fechaDonacion.getTime() === hoy.getTime()

        case 'semana':
          return (
            fechaDonacion >= inicioSemana &&
            fechaDonacion <= hoy
          )

        case 'mes':
          return (
            fechaDonacion >= inicioMes &&
            fechaDonacion <= hoy
          )

        case 'personalizado':
          if (
            inicioPersonalizado &&
            fechaDonacion < inicioPersonalizado
          ) {
            return false
          }

          if (
            finPersonalizado &&
            fechaDonacion > finPersonalizado
          ) {
            return false
          }

          return true

        default:
          return true
      }
    })
  }, [
    donaciones,
    busqueda,
    filtroFecha,
    fechaInicio,
    fechaFin,
  ])

  // PAGINACIÓN.
  const totalPaginas = Math.max(
    1,
    Math.ceil(
      donacionesFiltradas.length / REGISTROS_POR_PAGINA,
    ),
  )

  const paginaSegura = Math.min(paginaActual, totalPaginas)

  const donacionesPaginadas = useMemo(() => {
    const inicio =
      (paginaSegura - 1) * REGISTROS_POR_PAGINA

    return donacionesFiltradas.slice(
      inicio,
      inicio + REGISTROS_POR_PAGINA,
    )
  }, [donacionesFiltradas, paginaSegura])

  function cambiarFiltroFecha(filtro: FiltroFecha) {
    setFiltroFecha(filtro)
    setPaginaActual(1)

    if (filtro !== 'personalizado') {
      setFechaInicio('')
      setFechaFin('')
    }
  }

  function limpiarFiltros() {
    setBusqueda('')
    setFiltroFecha('todo')
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  function obtenerDatosEditables(
    donacion: Donacion,
  ): DatosDonacion {
    const datos: Record<string, unknown> = { ...donacion }

    delete datos.id
    delete datos.idMaterial
    delete datos.codigosEjemplares
    delete datos.fechaRegistro

    return datos as DatosDonacion
  }

  function mostrarAlerta(
    tipo: AlertType,
    titulo: string,
    mensaje: string,
  ) {
    setAlertaDonacion({
      type: tipo,
      title: titulo,
      message: mensaje,
    })

    registrarNotificacion(
      {
        tipo,
        titulo,
        mensaje,
      },
      {
        mostrarAviso: false,
      },
    )
  }

  // GUARDA UNA DONACIÓN NUEVA O ACTUALIZA UNA EXISTENTE.
  function guardarDonacion(datos: DatosDonacion) {
    const esEdicion = Boolean(donacionEnEdicion)

    // Comprobar permiso antes de modificar datos.
    if (esEdicion && !puedeEditar) {
      mostrarAlerta(
        'warning',
        'Permiso denegado',
        'No tienes autorización para editar donaciones.',
      )
      return
    }

    if (!esEdicion && !puedeRegistrar) {
      mostrarAlerta(
        'warning',
        'Permiso denegado',
        'No tienes autorización para registrar donaciones.',
      )
      return
    }

    try {
      if (donacionEnEdicion) {
        const donacionActualizada = actualizarDonacion(
          donacionEnEdicion.id,
          datos,
        )

        setDonaciones((actuales) =>
          actuales.map((donacion) =>
            donacion.id === donacionActualizada.id
              ? donacionActualizada
              : donacion,
          ),
        )

        mostrarAlerta(
          'success',
          '¡Donación actualizada!',
          'La donación se actualizó correctamente.',
        )
      } else {
        const nuevaDonacion = registrarDonacion(datos)

        setDonaciones((actuales) => [
          nuevaDonacion,
          ...actuales,
        ])

        setPaginaActual(1)

        mostrarAlerta(
          'success',
          '¡Donación registrada!',
          'La donación se registró correctamente.',
        )
      }

      setMostrarFormulario(false)
      setDonacionEnEdicion(null)
    } catch (errorRegistro) {
      const mensajeError =
        errorRegistro instanceof Error
          ? errorRegistro.message
          : 'No fue posible guardar la donación.'

      mostrarAlerta(
        'error',
        'No se pudo guardar la donación',
        mensajeError,
      )
    }
  }

  // ABRIR FORMULARIO DE NUEVA DONACIÓN.
  function abrirFormulario() {
    if (!puedeRegistrar) {
      mostrarAlerta(
        'warning',
        'Permiso denegado',
        'No tienes autorización para registrar donaciones.',
      )
      return
    }

    setDonacionEnEdicion(null)
    setAlertaDonacion(null)
    setMostrarFormulario(true)
  }

  // ABRIR FORMULARIO DE EDICIÓN.
  function abrirEdicion(donacion: Donacion) {
    if (!puedeEditar) {
      mostrarAlerta(
        'warning',
        'Permiso denegado',
        'No tienes autorización para editar donaciones.',
      )
      return
    }

    setDonacionEnEdicion(donacion)
    setDonacionSeleccionada(null)
    setAlertaDonacion(null)
    setMostrarFormulario(true)
  }

  function cerrarFormulario() {
    setMostrarFormulario(false)
    setDonacionEnEdicion(null)
  }

  function consultarDonacion(donacion: Donacion) {
    setDonacionSeleccionada(donacion)
  }

  function cerrarDetalle() {
    setDonacionSeleccionada(null)
  }

  // PROTECCIÓN DE VISUALIZACIÓN.
  if (!puedeVisualizar) {
    return (
      <div className="p-6">
        <AlertMessage
          type="warning"
          title="Acceso restringido"
          message="No tienes autorización para visualizar el módulo de donaciones. Solicita acceso al administrador." onClose={function (): void {
            throw new Error('Function not implemented.')
          } }        />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div />
        </div>

        {!mostrarFormulario && puedeRegistrar && (
          <button
            type="button"
            onClick={abrirFormulario}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#244A70] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1B3857] hover:shadow-md"
          >
            <Plus size={18} />
            Registrar donación
          </button>
        )}
      </div>

      {/* TARJETAS DE RESUMEN */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-2xl border border-[#4D9B59] bg-[#75BD7D] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[#173F25]">
                Total de donaciones
              </p>

              <p className="mt-2 text-3xl font-bold text-[#12351E]">
                {totalDonaciones}
              </p>
            </div>

            <div className="rounded-xl bg-[#5DA967] p-3 text-[#173F25]">
              <HandHeart size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#548CC7] bg-[#78A9DF] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[#173D69]">
                Ejemplares recibidos
              </p>

              <p className="mt-2 text-3xl font-bold text-[#12345B]">
                {totalEjemplares}
              </p>
            </div>

            <div className="rounded-xl bg-[#6398D2] p-3 text-[#173D69]">
              <Package size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#C69A32] bg-[#E8BD55] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[#62420A]">
                Materiales diferentes
              </p>

              <p className="mt-2 text-3xl font-bold text-[#513606]">
                {materialesDiferentes}
              </p>
            </div>

            <div className="rounded-xl bg-[#D9AA3F] p-3 text-[#62420A]">
              <BookOpen size={25} />
            </div>
          </div>
        </div>

      </div>

      {/* FORMULARIO */}
      {mostrarFormulario && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#193C2A]">
                {donacionEnEdicion
                  ? 'Editar donación'
                  : 'Nueva donación'}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {donacionEnEdicion
                  ? 'Corrige los datos del expediente seleccionado.'
                  : 'Completa los datos del material recibido.'}
              </p>
            </div>

            <button
              type="button"
              onClick={cerrarFormulario}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-[#E8EEE8] hover:text-[#285C38]"
              aria-label="Cerrar formulario"
            >
              <X size={20} />
            </button>
          </div>

          <DonacionForm
            key={donacionEnEdicion?.id ?? 'nueva-donacion'}
            initialData={
              donacionEnEdicion
                ? obtenerDatosEditables(donacionEnEdicion)
                : undefined
            }
            modoEdicion={Boolean(donacionEnEdicion)}
            onGuardar={guardarDonacion}
            onCancelar={cerrarFormulario}
          />
        </div>
      )}

      {/* HISTORIAL */}
      {!mostrarFormulario && (
        <section className="space-y-4">

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#193C2A]">
                Historial de donaciones
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Consulta y actualiza los expedientes de materiales recibidos.
              </p>
            </div>

            {/* BUSCADOR */}
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={busqueda}
                onChange={(evento) => {
                  setBusqueda(evento.target.value)
                  setPaginaActual(1)
                }}
                placeholder="Buscar por libro, autor, ISBN o clave..."
                className="w-full rounded-xl border border-[#C8D8E7] bg-white py-3 pl-10 pr-4 text-sm text-[#35413A] outline-none transition placeholder:text-gray-400 focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/10"
              />
            </div>
          </div>

          {/* FILTROS DE FECHA */}
          <div className="rounded-2xl border border-[#D8DED8] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays
                size={19}
                className="text-[#285B43]"
              />

              <h3 className="text-sm font-bold text-[#193C2A]">
                Filtrar por fecha de registro
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { valor: 'hoy', texto: 'Hoy' },
                { valor: 'semana', texto: 'Esta semana' },
                { valor: 'mes', texto: 'Este mes' },
                { valor: 'todo', texto: 'Todo el historial' },
                { valor: 'personalizado', texto: 'Personalizado' },
              ].map((filtro) => (
                <button
                  key={filtro.valor}
                  type="button"
                  onClick={() =>
                    cambiarFiltroFecha(filtro.valor as FiltroFecha)
                  }
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                    filtroFecha === filtro.valor
                      ? 'border-[#285B43] bg-[#285B43] text-white shadow-sm'
                      : 'border-[#D5DED5] bg-[#F5F7F3] text-[#35413A] hover:border-[#7BA184] hover:bg-[#E8EFE8]'
                  }`}
                >
                  {filtro.texto}
                </button>
              ))}
            </div>

            {filtroFecha === 'personalizado' && (
              <div className="mt-4 grid gap-3 border-t border-[#E4E9E3] pt-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fechaInicioDonaciones"
                    className="mb-1.5 block text-sm font-semibold text-[#35413A]"
                  >
                    Fecha inicial
                  </label>

                  <input
                    id="fechaInicioDonaciones"
                    type="date"
                    value={fechaInicio}
                    max={fechaFin || undefined}
                    onChange={(evento) => {
                      setFechaInicio(evento.target.value)
                      setPaginaActual(1)
                    }}
                    className="w-full rounded-xl border border-[#C8D8E7] bg-white px-3 py-2.5 text-sm text-[#35413A] outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="fechaFinDonaciones"
                    className="mb-1.5 block text-sm font-semibold text-[#35413A]"
                  >
                    Fecha final
                  </label>

                  <input
                    id="fechaFinDonaciones"
                    type="date"
                    value={fechaFin}
                    min={fechaInicio || undefined}
                    onChange={(evento) => {
                      setFechaFin(evento.target.value)
                      setPaginaActual(1)
                    }}
                    className="w-full rounded-xl border border-[#C8D8E7] bg-white px-3 py-2.5 text-sm text-[#35413A] outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/10"
                  />
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={limpiarFiltros}
                className="text-sm font-semibold text-[#244A70] transition hover:text-[#1B3857] hover:underline"
              >
                Limpiar filtros
              </button>
            </div>
          </div>

          {/* CONTADOR */}
          <div className="flex flex-col justify-between gap-2 text-sm text-gray-500 sm:flex-row sm:items-center">
            <p>
              Mostrando{' '}
              <span className="font-bold text-[#285B43]">
                {donacionesFiltradas.length === 0
                  ? 0
                  : (paginaSegura - 1) * REGISTROS_POR_PAGINA + 1}
                {' - '}
                {Math.min(
                  paginaSegura * REGISTROS_POR_PAGINA,
                  donacionesFiltradas.length,
                )}
              </span>{' '}
              de{' '}
              <span className="font-bold text-[#285B43]">
                {donacionesFiltradas.length}
              </span>{' '}
              donaciones encontradas.
            </p>

            <p>
              Total registrado: {totalDonaciones} donaciones.
            </p>
          </div>

          {/* TABLA */}
          <div className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
            {donacionesFiltradas.length > 0 ? (
              <DonacionesTable
                donaciones={donacionesPaginadas}
                onConsultar={consultarDonacion}
                onEditar={abrirEdicion}
              />
            ) : (
              <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                <div className="mb-3 rounded-full bg-[#E8EFE8] p-4">
                  <Search
                    size={28}
                    className="text-[#55745C]"
                  />
                </div>

                <h3 className="text-base font-bold text-[#35413A]">
                  No se encontraron donaciones
                </h3>

                <p className="mt-1 max-w-md text-sm text-gray-500">
                  No hay registros que coincidan con la búsqueda o el
                  periodo seleccionado.
                </p>

                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-4 rounded-lg bg-[#285B43] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#193F2D]"
                >
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>

          {/* PAGINACIÓN */}
          {donacionesFiltradas.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#D8DED8] bg-white px-4 py-3 shadow-sm sm:flex-row">
              <p className="text-sm text-gray-500">
                Página{' '}
                <span className="font-bold text-[#285B43]">
                  {paginaSegura}
                </span>{' '}
                de{' '}
                <span className="font-bold text-[#285B43]">
                  {totalPaginas}
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={paginaSegura === 1}
                  onClick={() =>
                    setPaginaActual((pagina) =>
                      Math.max(1, pagina - 1),
                    )
                  }
                  className="flex items-center gap-1 rounded-lg border border-[#D5DED5] bg-white px-3 py-2 text-sm font-semibold text-[#35413A] transition hover:bg-[#E8EFE8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Anterior
                </button>

                <button
                  type="button"
                  disabled={paginaSegura >= totalPaginas}
                  onClick={() =>
                    setPaginaActual((pagina) =>
                      Math.min(totalPaginas, pagina + 1),
                    )
                  }
                  className="flex items-center gap-1 rounded-lg border border-[#285B43] bg-[#285B43] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#193F2D] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}

        </section>
      )}

      {/* DETALLE DE DONACIÓN */}
      {donacionSeleccionada && (
        <DonacionDetails
          donacion={donacionSeleccionada}
          onCerrar={cerrarDetalle}
        />
      )}

      {/* NOTIFICACIONES */}
      {alertaDonacion && (
        <AlertMessage
          type={alertaDonacion.type}
          title={alertaDonacion.title}
          message={alertaDonacion.message}
          onClose={() => setAlertaDonacion(null)}
        />
      )}
    </div>
  )
}
