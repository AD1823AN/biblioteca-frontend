
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import type { Libro } from '../../types/libros.types'
import { librosMock } from '../../services/mocks/libros.mock'
import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'
import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import LibroForm from './components/LibroForm'
import type { DatosLibro } from './components/LibroForm'
import LibrosTable from './components/LibrosTable'
import LibroDetails from './components/LibroDetails'

type VistaCatalogo = 'registro' | 'visualizacion'
type TipoNotificacion = 'exito' | 'error'
type TipoAccion = 'desactivar' | 'reactivar'

type FiltroFecha =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todo'
  | 'personalizado'

type VistaResumen =
  | 'materiales'
  | 'ejemplares'
  | 'disponibles'
  | 'prestados'
  | 'activos'
  | 'inactivos'
  | null

interface Notificacion {
  tipo: TipoNotificacion
  mensaje: string
}

interface Confirmacion {
  tipo: TipoAccion
  libro: Libro
}

interface AlertaEdicion {
  type: AlertType
  title: string
  message: string
}

const STORAGE_LIBROS = 'biblioteca_libros'
const REGISTROS_POR_PAGINA = 10

function leerLibros(): Libro[] {
  try {
    const guardados = localStorage.getItem(STORAGE_LIBROS)

    if (guardados) {
      const librosGuardados = JSON.parse(guardados) as Libro[]

      return librosGuardados.map((libro) => ({
        ...libro,
        ejemplares: libro.ejemplares ?? [],
        historialPrestamos: libro.historialPrestamos ?? [],
      }))
    }

    return librosMock.map((libro) => ({
      ...libro,
      ejemplares: libro.ejemplares ?? [],
      historialPrestamos: libro.historialPrestamos ?? [],
    }))
  } catch (error) {
    console.error('Error al leer los materiales:', error)
    return librosMock
  }
}

export default function LibrosPage() {
  const { mostrarNotificacion: registrarNotificacion } =
    useNotificaciones()

  const { esAdmin, tienePermiso } = useAuth()

  // PERMISOS
  const puedeVisualizar =
    esAdmin || tienePermiso('libros', 'visualizar')

  const puedeRegistrar =
    esAdmin || tienePermiso('libros', 'registrar')

  const puedeEditar =
    esAdmin || tienePermiso('libros', 'editar')

  // ESTADOS
  const [libros, setLibros] = useState<Libro[]>(leerLibros)
  const [vista, setVista] = useState<VistaCatalogo>('visualizacion')
  const [busqueda, setBusqueda] = useState('')

  const [filtroFecha, setFiltroFecha] =
    useState<FiltroFecha>('todo')

  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const [libroSeleccionado, setLibroSeleccionado] =
    useState<Libro | null>(null)

  const [libroEnEdicion, setLibroEnEdicion] =
    useState<Libro | null>(null)

  const [notificacion, setNotificacion] =
    useState<Notificacion | null>(null)

  const [tiempoNotificacion, setTiempoNotificacion] = useState(0)

  const [confirmacion, setConfirmacion] =
    useState<Confirmacion | null>(null)

  const [vistaResumen, setVistaResumen] =
    useState<VistaResumen>(null)

  const [alertaEdicion, setAlertaEdicion] =
    useState<AlertaEdicion | null>(null)

  // COMPROBAR PERMISOS ACTUALIZADOS
  useEffect(() => {
    if (!puedeVisualizar) {
      setVista('visualizacion')
      setLibroEnEdicion(null)
      setLibroSeleccionado(null)
      setConfirmacion(null)
      setVistaResumen(null)
      return
    }

    if (vista === 'registro') {
      const puedeContinuar = libroEnEdicion
        ? puedeEditar
        : puedeRegistrar

      if (!puedeContinuar) {
        setVista('visualizacion')
        setLibroEnEdicion(null)
      }
    }

    if (confirmacion && !puedeEditar) {
      setConfirmacion(null)
    }
  }, [
    puedeVisualizar,
    puedeRegistrar,
    puedeEditar,
    vista,
    libroEnEdicion,
    confirmacion,
  ])

  // GUARDAR AUTOMÁTICAMENTE
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIBROS, JSON.stringify(libros))
    } catch (error) {
      console.error('Error al guardar los materiales:', error)
    }
  }, [libros])

  // CERRAR NOTIFICACIÓN AUTOMÁTICAMENTE
  useEffect(() => {
    if (!notificacion) return

    const temporizador = window.setTimeout(() => {
      setNotificacion(null)
    }, 3500)

    return () => window.clearTimeout(temporizador)
  }, [notificacion, tiempoNotificacion])

  // MOSTRAR NOTIFICACIÓN
  function mostrarNotificacion(
    tipo: TipoNotificacion,
    mensaje: string,
  ) {
    setNotificacion({ tipo, mensaje })
    setTiempoNotificacion((actual) => actual + 1)

    registrarNotificacion(
      {
        tipo: tipo === 'exito' ? 'success' : 'error',
        titulo:
          tipo === 'exito'
            ? '¡Operación exitosa!'
            : 'No se pudo completar',
        mensaje,
      },
      { mostrarAviso: false },
    )
  }

  // MOSTRAR ALERTA DE ERROR
  function mostrarAlertaError(mensaje: string) {
    setNotificacion(null)

    setAlertaEdicion({
      type: 'error',
      title: 'No se pudo completar',
      message: mensaje,
    })

    registrarNotificacion(
      {
        tipo: 'error',
        titulo: 'No se pudo completar',
        mensaje,
      },
      { mostrarAviso: false },
    )
  }

  // VALIDAR PERMISOS Y MOSTRAR AVISO
  function rechazarAccion(mensaje: string) {
    mostrarAlertaError(mensaje)
  }

  function normalizarTexto(texto: string) {
    return texto
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  }

  function obtenerFechaLocal(fecha: Date) {
    const anio = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')

    return `${anio}-${mes}-${dia}`
  }

  function obtenerFechaRegistro(fecha?: string) {
    if (!fecha) return ''

    const fechaConvertida = new Date(fecha)

    if (Number.isNaN(fechaConvertida.getTime())) {
      return ''
    }

    return obtenerFechaLocal(fechaConvertida)
  }

  function cambiarFiltroFecha(
    filtro: 'hoy' | 'semana' | 'mes' | 'todo',
  ) {
    setFiltroFecha(filtro)
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  // FILTRAR MATERIALES
  const librosFiltrados = libros.filter((libro) => {
    const texto = normalizarTexto(busqueda)

    const coincideBusqueda =
      !texto ||
      normalizarTexto(libro.titulo).includes(texto) ||
      libro.autores.some((autor) =>
        normalizarTexto(autor).includes(texto),
      ) ||
      normalizarTexto(libro.claveInterna).includes(texto) ||
      normalizarTexto(libro.isbn ?? '').includes(texto)

    if (!coincideBusqueda) return false

    if (filtroFecha === 'todo') return true

    const fechaLibro = obtenerFechaRegistro(libro.fechaRegistro)

    if (!fechaLibro) return false

    const hoy = new Date()
    const hoyFormato = obtenerFechaLocal(hoy)

    if (filtroFecha === 'hoy') {
      return fechaLibro === hoyFormato
    }

    if (filtroFecha === 'semana') {
      const lunes = new Date(hoy)
      const diaSemana = hoy.getDay()
      const diferencia = diaSemana === 0 ? 6 : diaSemana - 1

      lunes.setDate(hoy.getDate() - diferencia)

      const fechaLunes = obtenerFechaLocal(lunes)

      return fechaLibro >= fechaLunes && fechaLibro <= hoyFormato
    }

    if (filtroFecha === 'mes') {
      return (
        fechaLibro.substring(0, 7) ===
        hoyFormato.substring(0, 7)
      )
    }

    if (filtroFecha === 'personalizado') {
      if (fechaInicio && fechaLibro < fechaInicio) return false
      if (fechaFin && fechaLibro > fechaFin) return false
    }

    return true
  })

  // PAGINACIÓN
  const totalPaginas = Math.max(
    1,
    Math.ceil(librosFiltrados.length / REGISTROS_POR_PAGINA),
  )

  const librosPaginados = librosFiltrados.slice(
    (paginaActual - 1) * REGISTROS_POR_PAGINA,
    paginaActual * REGISTROS_POR_PAGINA,
  )

  useEffect(() => {
    setPaginaActual((pagina) => Math.min(pagina, totalPaginas))
  }, [totalPaginas])

  // RESUMEN
  const totalActivos = libros.filter(
    (libro) => libro.estado === 'Activo',
  ).length

  const totalInactivos = libros.filter(
    (libro) => libro.estado === 'Inactivo',
  ).length

  const totalEjemplares = libros.reduce(
    (total, libro) => total + (libro.ejemplares?.length ?? 0),
    0,
  )

  const totalDisponibles = libros.reduce(
    (total, libro) =>
      total +
      (libro.ejemplares ?? []).filter(
        (ejemplar) => ejemplar.estado === 'Disponible',
      ).length,
    0,
  )

  const totalPrestados = libros.reduce(
    (total, libro) =>
      total +
      (libro.ejemplares ?? []).filter(
        (ejemplar) => ejemplar.estado === 'Prestado',
      ).length,
    0,
  )

  // ABRIR REGISTRO
  function abrirRegistro() {
    if (!puedeRegistrar) {
      rechazarAccion(
        'No tienes permiso para registrar nuevos materiales. Solicita autorización al administrador.',
      )
      return
    }

    setLibroEnEdicion(null)
    setNotificacion(null)
    setAlertaEdicion(null)
    setVista('registro')
  }

  // ABRIR EDICIÓN
  function abrirEdicion(libro: Libro) {
    if (!puedeEditar) {
      rechazarAccion(
        'No tienes permiso para editar materiales. Solicita autorización al administrador.',
      )
      return
    }

    setLibroEnEdicion(libro)
    setLibroSeleccionado(null)
    setNotificacion(null)
    setAlertaEdicion(null)
    setVista('registro')
  }

  // GUARDAR MATERIAL
  function guardarLibro(datos: DatosLibro) {
    // VOLVER A VALIDAR EL PERMISO ANTES DE MODIFICAR DATOS
    if (libroEnEdicion && !puedeEditar) {
      rechazarAccion(
        'No tienes autorización para editar este material.',
      )
      return
    }

    if (!libroEnEdicion && !puedeRegistrar) {
      rechazarAccion(
        'No tienes autorización para registrar materiales.',
      )
      return
    }

    // VALIDAR CLAVE INTERNA DUPLICADA
    const claveDuplicada = libros.some(
      (libro) =>
        normalizarTexto(libro.claveInterna) ===
          normalizarTexto(datos.claveInterna) &&
        libro.id !== libroEnEdicion?.id,
    )

    if (claveDuplicada) {
      mostrarAlertaError(
        'La clave interna ya está asignada a otro material.',
      )
      return
    }

    // VALIDAR ISBN DUPLICADO
    const isbnNormalizado = normalizarTexto(datos.isbn ?? '')

    const isbnDuplicado =
      isbnNormalizado !== '' &&
      libros.some(
        (libro) =>
          normalizarTexto(libro.isbn ?? '') === isbnNormalizado &&
          libro.id !== libroEnEdicion?.id,
      )

    if (isbnDuplicado) {
      mostrarAlertaError(
        'Este ISBN ya está registrado en otro material.',
      )
      return
    }

    // ACTUALIZAR MATERIAL
    if (libroEnEdicion) {
      const libroActualizado: Libro = {
        ...libroEnEdicion,
        ...datos,
        id: libroEnEdicion.id,
        fechaRegistro: libroEnEdicion.fechaRegistro,
        fechaActualizacion: new Date().toISOString(),
      }

      setLibros((actuales) =>
        actuales.map((libro) =>
          libro.id === libroEnEdicion.id
            ? libroActualizado
            : libro,
        ),
      )

      setLibroEnEdicion(null)
      setVista('visualizacion')

      const mensaje = 'El material se actualizó correctamente.'

      setAlertaEdicion({
        type: 'success',
        title: '¡Material actualizado!',
        message: mensaje,
      })

      registrarNotificacion(
        {
          tipo: 'success',
          titulo: '¡Material actualizado!',
          mensaje,
        },
        { mostrarAviso: false },
      )

      return
    }

    // REGISTRAR NUEVO MATERIAL
    const nuevoLibro: Libro = {
      ...datos,
      id: Date.now(),
      fechaRegistro: new Date().toISOString(),
      estado: 'Activo',
    }

    setLibros((actuales) => [...actuales, nuevoLibro])
    setVista('visualizacion')

    mostrarNotificacion(
      'exito',
      'El material se registró correctamente.',
    )
  }

  // SOLICITAR DESACTIVACIÓN
  function desactivarLibro(libro: Libro) {
    if (!puedeEditar) {
      rechazarAccion(
        'No tienes permiso para desactivar materiales.',
      )
      return
    }

    setConfirmacion({ tipo: 'desactivar', libro })
  }

  // SOLICITAR REACTIVACIÓN
  function reactivarLibro(libro: Libro) {
    if (!puedeEditar) {
      rechazarAccion(
        'No tienes permiso para reactivar materiales.',
      )
      return
    }

    setConfirmacion({ tipo: 'reactivar', libro })
  }

  // EJECUTAR ACCIÓN CONFIRMADA
  function ejecutarConfirmacion() {
    if (!confirmacion) return

    // SEGUNDA VALIDACIÓN ANTES DE CAMBIAR EL ESTADO
    if (!puedeEditar) {
      setConfirmacion(null)
      rechazarAccion(
        'Tu cuenta no tiene autorización para modificar el estado de los materiales.',
      )
      return
    }

    const { tipo, libro } = confirmacion

    const nuevoEstado: Libro['estado'] =
      tipo === 'desactivar' ? 'Inactivo' : 'Activo'

    const fechaActualizacion = new Date().toISOString()

    setLibros((actuales) =>
      actuales.map((item) =>
        item.id === libro.id
          ? {
              ...item,
              estado: nuevoEstado,
              fechaActualizacion,
            }
          : item,
      ),
    )

    setLibroSeleccionado((actual) =>
      actual?.id === libro.id
        ? {
            ...actual,
            estado: nuevoEstado,
            fechaActualizacion,
          }
        : actual,
    )

    setConfirmacion(null)

    mostrarNotificacion(
      'exito',
      tipo === 'desactivar'
        ? 'El material se desactivó correctamente.'
        : 'El material se reactivó correctamente.',
    )
  }

  function cerrarFicha() {
    setLibroSeleccionado(null)
  }

  function cancelarFormulario() {
    setLibroEnEdicion(null)
    setVista('visualizacion')
  }

  // BLOQUEAR ACCESO A TODA LA PÁGINA SIN PERMISO DE VISUALIZACIÓN
  if (!puedeVisualizar) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5E5E2] text-[#98483F]">
            <AlertCircle size={32} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#193C2A]">
            Acceso restringido
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Tu cuenta no tiene permiso para consultar el catálogo bibliográfico.
            Solicita autorización al administrador del sistema.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-6">

      {/* NOTIFICACIONES */}
      {notificacion && (
        <div
          key={tiempoNotificacion}
          role="alert"
          className={`fixed right-5 top-5 z-[80] w-[calc(100%-2.5rem)] max-w-sm overflow-hidden rounded-2xl border bg-white shadow-2xl ${
            notificacion.tipo === 'exito'
              ? 'border-green-200'
              : 'border-red-200'
          }`}
        >
          <div className="flex items-start gap-3 p-4">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                notificacion.tipo === 'exito'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-red-100 text-red-600'
              }`}
            >
              {notificacion.tipo === 'exito' ? (
                <CheckCircle2 size={24} />
              ) : (
                <AlertCircle size={24} />
              )}
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p
                className={`text-sm font-bold ${
                  notificacion.tipo === 'exito'
                    ? 'text-green-800'
                    : 'text-red-800'
                }`}
              >
                {notificacion.tipo === 'exito'
                  ? '¡Operación exitosa!'
                  : 'No se pudo completar'}
              </p>

              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                {notificacion.mensaje}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNotificacion(null)}
              aria-label="Cerrar notificación"
              className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <X size={18} />
            </button>
          </div>

          <div
            className={`h-1 ${
              notificacion.tipo === 'exito'
                ? 'bg-green-100'
                : 'bg-red-100'
            }`}
          >
            <div
              key={tiempoNotificacion}
              className={`h-full origin-left animate-[progresoNotificacion_3.5s_linear_forwards] ${
                notificacion.tipo === 'exito'
                  ? 'bg-green-500'
                  : 'bg-red-500'
              }`}
            />
          </div>
        </div>
      )}

      {/* RESUMEN */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[
          {
            id: 'materiales' as const,
            titulo: 'Total de materiales',
            cantidad: libros.length,
            descripcion: 'Materiales registrados',
            color: 'border-[#AFC9E7] bg-[#C4D9F1] text-blue-700',
          },
          {
            id: 'ejemplares' as const,
            titulo: 'Total de ejemplares',
            cantidad: totalEjemplares,
            descripcion: 'Ejemplares registrados',
            color: 'border-[#C9AEDF] bg-[#DCC8EB] text-violet-700',
          },
          {
            id: 'disponibles' as const,
            titulo: 'Ejemplares disponibles',
            cantidad: totalDisponibles,
            descripcion: 'Listos para préstamo',
            color: 'border-[#A8D3AC] bg-[#C5E5C7] text-green-700',
          },
          {
            id: 'prestados' as const,
            titulo: 'Ejemplares prestados',
            cantidad: totalPrestados,
            descripcion: 'Actualmente en préstamo',
            color: 'border-[#E2A99A] bg-[#F0C5B9] text-orange-700',
          },
          {
            id: 'activos' as const,
            titulo: 'Materiales activos',
            cantidad: totalActivos,
            descripcion: 'Disponibles en el catálogo',
            color: 'border-[#91CBB7] bg-[#B9E0D0] text-emerald-700',
          },
          {
            id: 'inactivos' as const,
            titulo: 'Materiales inactivos',
            cantidad: totalInactivos,
            descripcion: 'Materiales desactivados',
            color: 'border-[#DFC77F] bg-[#F0D99B] text-yellow-800',
          },
        ].map((tarjeta) => (
          <button
            key={tarjeta.id}
            type="button"
            onClick={() => setVistaResumen(tarjeta.id)}
            aria-pressed={vistaResumen === tarjeta.id}
            className={`rounded-2xl border p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${tarjeta.color} ${
              vistaResumen === tarjeta.id
                ? 'ring-2 ring-[#244A70]/30'
                : ''
            }`}
          >
            <p className="text-sm font-semibold">{tarjeta.titulo}</p>
            <p className="mt-1 text-3xl font-bold">
              {tarjeta.cantidad}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              {tarjeta.descripcion}
            </p>
          </button>
        ))}
      </div>

      {/* RESULTADOS DE LAS TARJETAS */}
      {vistaResumen !== null && (
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-gray-800">
              {vistaResumen === 'materiales'
                ? 'Todos los materiales'
                : vistaResumen === 'ejemplares'
                  ? 'Todos los ejemplares'
                  : vistaResumen === 'disponibles'
                    ? 'Ejemplares disponibles'
                    : vistaResumen === 'prestados'
                      ? 'Ejemplares prestados'
                      : vistaResumen === 'activos'
                        ? 'Materiales activos'
                        : 'Materiales inactivos'}
            </h2>

            <button
              type="button"
              onClick={() => setVistaResumen(null)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Volver al catálogo
            </button>
          </div>

          {(vistaResumen === 'materiales' ||
            vistaResumen === 'activos' ||
            vistaResumen === 'inactivos') && (
            <LibrosTable
              libros={
                vistaResumen === 'activos'
                  ? libros.filter((libro) => libro.estado === 'Activo')
                  : vistaResumen === 'inactivos'
                    ? libros.filter((libro) => libro.estado === 'Inactivo')
                    : libros
              }
              onConsultar={setLibroSeleccionado}
              onEditar={abrirEdicion}
              onDesactivar={desactivarLibro}
              onReactivar={reactivarLibro}
            />
          )}

          {(vistaResumen === 'ejemplares' ||
            vistaResumen === 'disponibles' ||
            vistaResumen === 'prestados') && (
            <div className="overflow-x-auto">
              {libros.every((libro) =>
                (libro.ejemplares ?? []).filter((ejemplar) =>
                  vistaResumen === 'disponibles'
                    ? ejemplar.estado === 'Disponible'
                    : vistaResumen === 'prestados'
                      ? ejemplar.estado === 'Prestado'
                      : true,
                ).length === 0,
              ) ? (
                <p className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                  No hay ejemplares para mostrar en esta categoría.
                </p>
              ) : (
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-[#35413A] text-white">
                      <th className="px-4 py-3 font-semibold">Material</th>
                      <th className="px-4 py-3 font-semibold">Código</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                      <th className="px-4 py-3 font-semibold">Ubicación</th>
                    </tr>
                  </thead>

                  <tbody>
                    {libros.flatMap((libro) =>
                      (libro.ejemplares ?? [])
                        .filter((ejemplar) =>
                          vistaResumen === 'disponibles'
                            ? ejemplar.estado === 'Disponible'
                            : vistaResumen === 'prestados'
                              ? ejemplar.estado === 'Prestado'
                              : true,
                        )
                        .map((ejemplar) => (
                          <tr
                            key={`${libro.id}-${ejemplar.id}`}
                            className="border-b border-gray-100 hover:bg-[#E9EEE8]"
                          >
                            <td className="px-4 py-3 font-medium text-gray-800">
                              {libro.titulo}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {ejemplar.codigo}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  ejemplar.estado === 'Disponible'
                                    ? 'bg-green-100 text-green-700'
                                    : ejemplar.estado === 'Prestado'
                                      ? 'bg-orange-100 text-orange-700'
                                      : 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {ejemplar.estado}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              Pasillo {ejemplar.ubicacion.pasillo},
                              {' '}estante {ejemplar.ubicacion.estante},
                              {' '}nivel {ejemplar.ubicacion.nivel}
                            </td>
                          </tr>
                        )),
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      )}

      {/* NAVEGACIÓN */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200">
        {puedeRegistrar && (
          <button
            type="button"
            onClick={abrirRegistro}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
              vista === 'registro'
                ? 'border-[#244A70] text-[#244A70]'
                : 'border-transparent text-gray-500 hover:text-[#244A70]'
            }`}
          >
            Registrar material
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setLibroEnEdicion(null)
            setVista('visualizacion')
          }}
          className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
            vista === 'visualizacion'
              ? 'border-[#244A70] text-[#244A70]'
              : 'border-transparent text-gray-500 hover:text-[#244A70]'
          }`}
        >
          Visualización de materiales
        </button>
      </div>

      {/* VISTA DE REGISTRO O EDICIÓN */}
      {vista === 'registro' && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-800">
              {libroEnEdicion ? 'Editar material' : 'Registro de material'}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Completa la información bibliográfica y la ubicación del material.
            </p>
          </div>

          <LibroForm
            key={libroEnEdicion?.id ?? 'nuevo'}
            libroInicial={libroEnEdicion ?? undefined}
            onSubmit={guardarLibro}
            onCancel={cancelarFormulario}
          />
        </div>
      )}

      {/* VISTA DE VISUALIZACIÓN */}
      {vista === 'visualizacion' && (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Materiales registrados
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Busca por título, autor, ISBN o clave interna.
              </p>
            </div>

            {puedeRegistrar && (
              <button
                type="button"
                onClick={abrirRegistro}
                className="rounded-lg bg-[#244A70] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1B3857]"
              >
                + Registrar material
              </button>
            )}
          </div>

          {/* BÚSQUEDA */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <input
              type="text"
              value={busqueda}
              onChange={(event) => {
                setBusqueda(event.target.value)
                setPaginaActual(1)
              }}
              placeholder="Buscar por título, autor, ISBN o clave interna..."
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* FILTROS DE FECHA */}
          <div className="space-y-4 rounded-xl border border-[#D8DED8] bg-[#F2F5F0] p-4">
            <div className="flex items-center gap-2">
              <CalendarDays size={19} className="text-[#315F86]" />
              <h3 className="text-sm font-semibold text-[#263B30]">
                Filtrar materiales por fecha de registro
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { valor: 'hoy', texto: 'Hoy' },
                { valor: 'semana', texto: 'Esta semana' },
                { valor: 'mes', texto: 'Este mes' },
                { valor: 'todo', texto: 'Todo el catálogo' },
              ].map((filtro) => (
                <button
                  key={filtro.valor}
                  type="button"
                  onClick={() =>
                    cambiarFiltroFecha(
                      filtro.valor as 'hoy' | 'semana' | 'mes' | 'todo',
                    )
                  }
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                    filtroFecha === filtro.valor
                      ? 'border-[#244A70] bg-[#244A70] text-white shadow-sm'
                      : 'border-[#C9D5CA] bg-white text-[#35413A] hover:border-[#75BD7D] hover:bg-[#E5EFE3]'
                  }`}
                >
                  {filtro.texto}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#35413A]">
                  Fecha inicial
                </label>
                <input
                  type="date"
                  value={fechaInicio}
                  max={fechaFin || undefined}
                  onChange={(event) => {
                    setFechaInicio(event.target.value)
                    setFiltroFecha('personalizado')
                    setPaginaActual(1)
                  }}
                  className="w-full rounded-lg border border-[#C9D5CA] bg-white px-3 py-2.5 text-sm text-[#263B30] outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#35413A]">
                  Fecha final
                </label>
                <input
                  type="date"
                  value={fechaFin}
                  min={fechaInicio || undefined}
                  onChange={(event) => {
                    setFechaFin(event.target.value)
                    setFiltroFecha('personalizado')
                    setPaginaActual(1)
                  }}
                  className="w-full rounded-lg border border-[#C9D5CA] bg-white px-3 py-2.5 text-sm text-[#263B30] outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
                />
              </div>

              <button
                type="button"
                onClick={() => cambiarFiltroFecha('todo')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C69A32] bg-[#E8BD55] px-4 py-2.5 text-sm font-semibold text-[#62420A] transition hover:bg-[#D9AA3F]"
              >
                <X size={16} />
                Limpiar fechas
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D8DED8] pt-3">
              <p className="text-xs text-[#526256]">
                {filtroFecha === 'personalizado'
                  ? 'Mostrando materiales del rango de fechas seleccionado.'
                  : filtroFecha === 'hoy'
                    ? 'Mostrando materiales registrados hoy.'
                    : filtroFecha === 'semana'
                      ? 'Mostrando materiales registrados esta semana.'
                      : filtroFecha === 'mes'
                        ? 'Mostrando materiales registrados este mes.'
                        : 'Mostrando todos los materiales del catálogo.'}
              </p>

              <span className="rounded-full bg-[#78A9DF] px-3 py-1 text-xs font-bold text-[#173D69]">
                {librosFiltrados.length} resultados
              </span>
            </div>
          </div>

          {/* TABLA */}
          {librosFiltrados.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#C9D5CA] bg-white p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E5EFE3] text-[#315F45]">
                <BookOpen size={23} />
              </div>
              <p className="mt-3 font-semibold text-[#35413A]">
                No se encontraron materiales
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Prueba con otro término de búsqueda o selecciona otro periodo.
              </p>
            </div>
          ) : (
            <>
              <LibrosTable
                libros={librosPaginados}
                onConsultar={setLibroSeleccionado}
                onEditar={abrirEdicion}
                onDesactivar={desactivarLibro}
                onReactivar={reactivarLibro}
              />

              {/* PAGINACIÓN */}
              <div className="rounded-xl border border-[#D8DED8] bg-white px-4 py-3 shadow-sm">
                <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                  <p className="text-sm text-gray-600">
                    Mostrando{' '}
                    <span className="font-semibold text-[#315F86]">
                      {(paginaActual - 1) * REGISTROS_POR_PAGINA + 1}–
                      {Math.min(
                        paginaActual * REGISTROS_POR_PAGINA,
                        librosFiltrados.length,
                      )}
                    </span>{' '}
                    de{' '}
                    <span className="font-semibold text-[#315F86]">
                      {librosFiltrados.length}
                    </span>{' '}
                    materiales
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPaginaActual((pagina) => Math.max(1, pagina - 1))
                      }
                      disabled={paginaActual <= 1}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#9AB5D0] px-3 py-2 text-sm font-medium text-[#244A70] transition hover:bg-[#EAF1F8] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                      Anterior
                    </button>

                    <span className="min-w-[100px] text-center text-sm font-semibold text-[#35413A]">
                      Página {paginaActual} de {totalPaginas}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setPaginaActual((pagina) =>
                          Math.min(totalPaginas, pagina + 1),
                        )
                      }
                      disabled={paginaActual >= totalPaginas}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#9AB5D0] px-3 py-2 text-sm font-medium text-[#244A70] transition hover:bg-[#EAF1F8] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Siguiente
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* FICHA DEL MATERIAL */}
      {libroSeleccionado && (
        <LibroDetails
          libro={libroSeleccionado}
          onCerrar={cerrarFicha}
          onEditar={abrirEdicion}
          onDesactivar={desactivarLibro}
          onReactivar={reactivarLibro}
        />
      )}

      {/* MODAL DE CONFIRMACIÓN */}
      {confirmacion && puedeEditar && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmacion(null)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="p-6">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  confirmacion.tipo === 'desactivar'
                    ? 'bg-red-50 text-red-600'
                    : 'bg-green-50 text-green-600'
                }`}
              >
                {confirmacion.tipo === 'desactivar' ? (
                  <AlertCircle size={32} />
                ) : (
                  <CheckCircle2 size={32} />
                )}
              </div>

              <div className="mt-5 text-center">
                <h2
                  id="titulo-confirmacion"
                  className="text-xl font-bold text-gray-800"
                >
                  {confirmacion.tipo === 'desactivar'
                    ? '¿Desactivar este material?'
                    : '¿Reactivar este material?'}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-gray-500">
                  {confirmacion.tipo === 'desactivar'
                    ? 'Estás a punto de desactivar'
                    : 'Estás a punto de reactivar'}{' '}
                  <span className="font-semibold text-gray-800">
                    "{confirmacion.libro.titulo}"
                  </span>
                  .{' '}
                  {confirmacion.tipo === 'desactivar'
                    ? 'El registro y su historial se conservarán, pero el material dejará de estar activo.'
                    : 'El material volverá a estar activo en el catálogo bibliográfico.'}
                </p>
              </div>

              <div
                className={`mt-5 rounded-xl p-3 text-center text-xs ${
                  confirmacion.tipo === 'desactivar'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-green-50 text-green-700'
                }`}
              >
                {confirmacion.tipo === 'desactivar'
                  ? 'Esta acción no elimina el registro del catálogo.'
                  : 'El historial anterior del material se conservará.'}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 p-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmacion(null)}
                className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={ejecutarConfirmacion}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                  confirmacion.tipo === 'desactivar'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {confirmacion.tipo === 'desactivar'
                  ? 'Sí, desactivar'
                  : 'Sí, reactivar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE ÉXITO O ERROR */}
      {alertaEdicion && (
        <AlertMessage
          type={alertaEdicion.type}
          title={alertaEdicion.title}
          message={alertaEdicion.message}
          onClose={() => setAlertaEdicion(null)}
        />
      )}
    </section>
  )
}
