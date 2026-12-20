
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

import type { Libro } from '../../types/libros.types'
import type { Usuario } from '../../types/usuarios.types'
import type {
  EstadoSolicitud,
  SolicitudMaterial,
} from '../../types/solicitudes.types'

import { librosMock } from '../../services/mocks/libros.mock'

import SolicitudForm from './components/SolicitudForm'
import type { DatosSolicitud } from './components/SolicitudForm'

import SolicitudesTable from './components/SolicitudesTable'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

const CLAVE_LIBROS = 'biblioteca_libros'
const CLAVE_USUARIOS = 'biblioteca_usuarios'
const CLAVE_SOLICITUDES = 'biblioteca_solicitudes'

const REGISTROS_POR_PAGINA = 10

type VistaSolicitudes = 'registro' | 'historial'

type FiltroFecha =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todos'
  | 'personalizado'

interface Alerta {
  tipo: AlertType
  titulo: string
  mensaje: string
}

interface ResultadoLecturaSolicitudes {
  datos: SolicitudMaterial[]
  error: string
}

function normalizarTexto(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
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

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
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

function leerLibros(): Libro[] {
  try {
    const guardados = localStorage.getItem(CLAVE_LIBROS)

    if (!guardados) {
      return librosMock
    }

    const libros = JSON.parse(guardados) as Libro[]

    return libros.map((libro) => ({
      ...libro,
      autores: libro.autores ?? [],
      ejemplares: libro.ejemplares ?? [],
      historialPrestamos: libro.historialPrestamos ?? [],
    }))
  } catch (error) {
    console.error('Error al leer el catálogo:', error)
    return librosMock
  }
}

function leerUsuarios(): Usuario[] {
  try {
    const guardados = localStorage.getItem(CLAVE_USUARIOS)

    if (!guardados) {
      return []
    }

    return JSON.parse(guardados) as Usuario[]
  } catch (error) {
    console.error('Error al leer los usuarios:', error)
    return []
  }
}

function leerSolicitudes(): ResultadoLecturaSolicitudes {
  try {
    const guardadas = localStorage.getItem(CLAVE_SOLICITUDES)

    if (!guardadas) {
      return { datos: [], error: '' }
    }

    const solicitudes = JSON.parse(guardadas) as Partial<SolicitudMaterial>[]

    if (!Array.isArray(solicitudes)) {
      throw new Error('El formato de las solicitudes no es válido.')
    }

    const datos = solicitudes.map((solicitud) => ({
      id: solicitud.id ?? `SOL-${Date.now()}`,
      usuarioId: solicitud.usuarioId ?? 0,
      nombreSolicitante: solicitud.nombreSolicitante ?? 'No registrado',
      matriculaSolicitante: solicitud.matriculaSolicitante ?? '',
      tituloSolicitado: solicitud.tituloSolicitado ?? '',
      autor: solicitud.autor ?? '',
      carreraAreaSolicitante:
        solicitud.carreraAreaSolicitante ?? '',
      motivo: solicitud.motivo ?? '',
      fechaSolicitud: solicitud.fechaSolicitud ?? '',
      estado: solicitud.estado ?? 'Pendiente',
      observaciones: solicitud.observaciones ?? '',
    }))

    return { datos, error: '' }
  } catch (error) {
    console.error('Error al leer las solicitudes:', error)

    return {
      datos: [],
      error:
        'No fue posible cargar el historial de solicitudes. Verifica los datos guardados en el navegador.',
    }
  }
}

function obtenerFechaActual(): string {
  return new Date().toLocaleDateString('es-MX')
}

export default function SolicitudesPage() {
  const { mostrarNotificacion: registrarNotificacion } =
    useNotificaciones()

  const { tienePermiso } = useAuth()

  const puedeVisualizar = tienePermiso('solicitudes', 'visualizar')
  const puedeRegistrar = tienePermiso('solicitudes', 'registrar')
  const puedeEditar = tienePermiso('solicitudes', 'editar')

  const [libros, setLibros] = useState<Libro[]>(leerLibros)
  const [usuarios, setUsuarios] = useState<Usuario[]>(leerUsuarios)

  const [resultadoInicial] = useState(leerSolicitudes)

  const [solicitudes, setSolicitudes] =
    useState<SolicitudMaterial[]>(resultadoInicial.datos)

  const [busqueda, setBusqueda] = useState('')

  const [vista, setVista] = useState<VistaSolicitudes>(
    puedeRegistrar ? 'registro' : 'historial',
  )

  const [filtroFecha, setFiltroFecha] =
    useState<FiltroFecha>('todos')

  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')

  const [paginaActual, setPaginaActual] = useState(1)

  const [alerta, setAlerta] = useState<Alerta | null>(
    resultadoInicial.error
      ? {
          tipo: 'error',
          titulo: 'Error al cargar solicitudes',
          mensaje: resultadoInicial.error,
        }
      : null,
  )

  const hoy = obtenerFechaLocal()
  const inicioSemana = obtenerInicioSemana()

  useEffect(() => {
    if (!puedeVisualizar || !resultadoInicial.error) return

    registrarNotificacion(
      {
        tipo: 'error',
        titulo: 'Error al cargar solicitudes',
        mensaje: resultadoInicial.error,
      },
      { mostrarAviso: false },
    )
  }, [
    puedeVisualizar,
    resultadoInicial.error,
    registrarNotificacion,
  ])

  function mostrarAlerta(
    tipo: AlertType,
    titulo: string,
    mensaje: string,
  ) {
    setAlerta({ tipo, titulo, mensaje })

    registrarNotificacion(
      { tipo, titulo, mensaje },
      { mostrarAviso: false },
    )
  }

  function mostrarAvisoPermiso() {
    mostrarAlerta(
      'warning',
      'Acción no autorizada',
      'Tu cuenta no tiene los permisos necesarios para realizar esta operación.',
    )
  }

  // Actualizar catálogo y usuarios cuando cambien en otra pestaña.
  useEffect(() => {
    if (!puedeVisualizar) return

    function actualizarDatos() {
      setLibros(leerLibros())
      setUsuarios(leerUsuarios())
    }

    window.addEventListener('storage', actualizarDatos)

    return () => {
      window.removeEventListener('storage', actualizarDatos)
    }
  }, [puedeVisualizar])

  // Buscar materiales activos por título o autor.
  const materialesEncontrados = useMemo(() => {
    if (!puedeVisualizar) return []

    const texto = normalizarTexto(busqueda)

    if (!texto) {
      return []
    }

    return libros.filter((libro) => {
      if (libro.estado !== 'Activo') {
        return false
      }

      const coincideTitulo = normalizarTexto(
        libro.titulo,
      ).includes(texto)

      const coincideAutor = libro.autores.some((autor) =>
        normalizarTexto(autor).includes(texto),
      )

      return coincideTitulo || coincideAutor
    })
  }, [libros, busqueda, puedeVisualizar])

  // Resumen general de solicitudes.
  const totalPendientes = solicitudes.filter(
    (solicitud) => solicitud.estado === 'Pendiente',
  ).length

  const totalEnRevision = solicitudes.filter(
    (solicitud) => solicitud.estado === 'En revisión',
  ).length

  const totalAtendidas = solicitudes.filter(
    (solicitud) => solicitud.estado === 'Atendida',
  ).length

  // Filtrado del historial por búsqueda y fecha.
  const solicitudesFiltradas = useMemo(() => {
    if (!puedeVisualizar) return []

    const texto = normalizarTexto(busqueda)

    return solicitudes
      .filter((solicitud) => {
        const fecha = normalizarFecha(solicitud.fechaSolicitud)

        let coincideFecha = true

        if (filtroFecha === 'hoy') {
          coincideFecha = fecha === hoy
        }

        if (filtroFecha === 'semana') {
          coincideFecha =
            fecha !== '' &&
            fecha >= inicioSemana &&
            fecha <= hoy
        }

        if (filtroFecha === 'mes') {
          coincideFecha =
            fecha !== '' &&
            fecha.substring(0, 7) === hoy.substring(0, 7)
        }

        if (filtroFecha === 'personalizado') {
          coincideFecha =
            fecha !== '' &&
            (!fechaInicio || fecha >= fechaInicio) &&
            (!fechaFin || fecha <= fechaFin)
        }

        if (!coincideFecha) return false

        if (!texto) return true

        const campos = [
          solicitud.id,
          solicitud.nombreSolicitante,
          solicitud.matriculaSolicitante,
          solicitud.carreraAreaSolicitante,
          solicitud.tituloSolicitado,
          solicitud.autor,
          solicitud.motivo,
          solicitud.estado,
          solicitud.observaciones,
        ]

        return campos.some((campo) =>
          normalizarTexto(String(campo ?? '')).includes(texto),
        )
      })
      .sort((a, b) => {
        return normalizarFecha(b.fechaSolicitud).localeCompare(
          normalizarFecha(a.fechaSolicitud),
        )
      })
  }, [
    solicitudes,
    busqueda,
    filtroFecha,
    fechaInicio,
    fechaFin,
    hoy,
    inicioSemana,
    puedeVisualizar,
  ])

  // Paginación del historial.
  const totalPaginas = Math.ceil(
    solicitudesFiltradas.length / REGISTROS_POR_PAGINA,
  )

  const solicitudesPaginadas = useMemo(() => {
    const inicio = (paginaActual - 1) * REGISTROS_POR_PAGINA

    return solicitudesFiltradas.slice(
      inicio,
      inicio + REGISTROS_POR_PAGINA,
    )
  }, [solicitudesFiltradas, paginaActual])

  useEffect(() => {
    setPaginaActual(1)
  }, [busqueda, filtroFecha, fechaInicio, fechaFin])

  useEffect(() => {
    if (paginaActual > Math.max(totalPaginas, 1)) {
      setPaginaActual(Math.max(totalPaginas, 1))
    }
  }, [paginaActual, totalPaginas])

  // Registrar una solicitud nueva.
  function registrarSolicitud(datos: DatosSolicitud): boolean {
    if (!puedeVisualizar || !puedeRegistrar) {
      mostrarAvisoPermiso()
      return false
    }

    const nuevaSolicitud: SolicitudMaterial = {
      id: `SOL-${Date.now()}`,

      usuarioId: datos.usuarioId,
      nombreSolicitante: datos.nombreSolicitante,
      matriculaSolicitante: datos.matriculaSolicitante,
      carreraAreaSolicitante: datos.carreraAreaSolicitante,

      tituloSolicitado: datos.tituloSolicitado,
      autor: datos.autor,
      motivo: datos.motivo,
      fechaSolicitud: obtenerFechaActual(),
      estado: 'Pendiente',
      observaciones: datos.observaciones,
    }

    const solicitudesActualizadas = [
      nuevaSolicitud,
      ...solicitudes,
    ]

    try {
      localStorage.setItem(
        CLAVE_SOLICITUDES,
        JSON.stringify(solicitudesActualizadas),
      )

      setSolicitudes(solicitudesActualizadas)
      setBusqueda('')

      mostrarAlerta(
        'success',
        'Solicitud registrada',
        `La solicitud ${nuevaSolicitud.id} se registró correctamente para ${nuevaSolicitud.nombreSolicitante}.`,
      )

      return true
    } catch (error) {
      console.error('Error al guardar la solicitud:', error)

      mostrarAlerta(
        'error',
        'No se pudo registrar la solicitud',
        'Ocurrió un problema al guardar la solicitud. Verifica el almacenamiento del navegador e inténtalo nuevamente.',
      )

      return false
    }
  }

  // Actualizar el estado de una solicitud.
  function cambiarEstado(
    id: string,
    nuevoEstado: EstadoSolicitud,
  ) {
    if (!puedeVisualizar || !puedeEditar) {
      mostrarAvisoPermiso()
      return
    }

    const solicitudesActualizadas = solicitudes.map((solicitud) =>
      solicitud.id === id
        ? { ...solicitud, estado: nuevoEstado }
        : solicitud,
    )

    try {
      localStorage.setItem(
        CLAVE_SOLICITUDES,
        JSON.stringify(solicitudesActualizadas),
      )

      setSolicitudes(solicitudesActualizadas)

      mostrarAlerta(
        'success',
        'Estado actualizado',
        `El estado de la solicitud ${id} se actualizó a "${nuevoEstado}".`,
      )
    } catch (error) {
      console.error('Error al actualizar la solicitud:', error)

      mostrarAlerta(
        'error',
        'No se pudo actualizar',
        'Ocurrió un problema al guardar el nuevo estado de la solicitud.',
      )
    }
  }

  function cambiarVista(nuevaVista: VistaSolicitudes) {
    if (!puedeVisualizar) return

    if (nuevaVista === 'registro' && !puedeRegistrar) {
      mostrarAvisoPermiso()
      return
    }

    setVista(nuevaVista)
    setAlerta(null)
  }

  function limpiarFiltros() {
    if (!puedeVisualizar) return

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

  if (!puedeVisualizar) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Search size={30} />
          </div>

          <h2 className="text-xl font-bold text-gray-800">
            Acceso no autorizado
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            No cuentas con los permisos necesarios para consultar
            las solicitudes de la biblioteca.
          </p>
        </section>
      </div>
    )
  }

  return (
    <section className="space-y-6">

      {/* MODAL DE NOTIFICACIONES */}
      {alerta && (
        <AlertMessage
          type={alerta.tipo}
          title={alerta.titulo}
          message={alerta.mensaje}
          onClose={() => setAlerta(null)}
        />
      )}

      {/* RESUMEN */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* TOTAL DE SOLICITUDES */}
        <div className="rounded-2xl border border-[#548CC7] bg-[#78A9DF] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-semibold text-[#173D69]">
            Total de solicitudes
          </p>

          <p className="mt-2 text-3xl font-bold text-[#12345B]">
            {solicitudes.length}
          </p>
        </div>

        {/* PENDIENTES */}
        <div className="rounded-2xl border border-[#C69A32] bg-[#E8BD55] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-semibold text-[#62420A]">
            Pendientes
          </p>

          <p className="mt-2 text-3xl font-bold text-[#513606]">
            {totalPendientes}
          </p>
        </div>

        {/* EN REVISIÓN */}
        <div className="rounded-2xl border border-[#398F79] bg-[#65BDA5] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-semibold text-[#174C40]">
            En revisión
          </p>

          <p className="mt-2 text-3xl font-bold text-[#123F35]">
            {totalEnRevision}
          </p>
        </div>

        {/* ATENDIDAS */}
        <div className="rounded-2xl border border-[#4D9B59] bg-[#75BD7D] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-semibold text-[#173F25]">
            Atendidas
          </p>

          <p className="mt-2 text-3xl font-bold text-[#12351E]">
            {totalAtendidas}
          </p>
        </div>
      </div>

      {/* NAVEGACIÓN */}
      <div className="flex flex-wrap gap-2 border-b border-[#D8DED8]">
        {puedeRegistrar && (
          <button
            type="button"
            onClick={() => cambiarVista('registro')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              vista === 'registro'
                ? 'border-[#244A70] text-[#244A70]'
                : 'border-transparent text-gray-500 hover:text-[#285C38]'
            }`}
          >
            Nueva solicitud
          </button>
        )}

        <button
          type="button"
          onClick={() => cambiarVista('historial')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            vista === 'historial'
              ? 'border-[#244A70] text-[#244A70]'
              : 'border-transparent text-gray-500 hover:text-[#285C38]'
          }`}
        >
          Historial de solicitudes
        </button>
      </div>

      {/* REGISTRO */}
      {vista === 'registro' && puedeRegistrar && (
        <div className="space-y-5">

          {/* BÚSQUEDA EN CATÁLOGO */}
          <section className="rounded-2xl border border-[#548CC7] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-[#193C2A]">
              Consultar catálogo bibliográfico
            </h2>

            <p className="mb-4 mt-1 text-sm text-gray-500">
              Antes de registrar una solicitud, puedes comprobar
              si el material ya existe en la biblioteca.
            </p>

            <input
              type="search"
              value={busqueda}
              onChange={(evento) =>
                setBusqueda(evento.target.value)
              }
              placeholder="Buscar por título o autor..."
              className="w-full rounded-xl border border-[#AFC9E7] bg-white px-4 py-3 text-sm text-[#35413A] shadow-sm outline-none transition placeholder:text-gray-400 focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
            />

            {busqueda.trim() !== '' && (
              <div className="mt-5">
                {materialesEncontrados.length > 0 ? (
                  <>
                    <p className="mb-3 text-sm font-semibold text-[#35413A]">
                      Materiales encontrados:
                    </p>

                    <div className="space-y-3">
                      {materialesEncontrados.map((libro) => (
                        <div
                          key={libro.id}
                          className="rounded-xl border border-[#4D9B59] bg-[#75BD7D] p-4 shadow-sm"
                        >
                          <p className="font-bold text-[#173F25]">
                            {libro.titulo}
                          </p>

                          <p className="mt-1 text-sm text-[#214D30]">
                            Autor(es): {libro.autores.join(', ')}
                          </p>

                          <p className="mt-1 text-xs text-[#285C38]">
                            Clave: {libro.claveInterna}
                          </p>

                          <p className="mt-2 text-sm font-semibold text-[#173F25]">
                            Este material ya está registrado en el catálogo.
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-[#C69A32] bg-[#E8BD55] p-4 shadow-sm">
                    <p className="font-bold text-[#62420A]">
                      No se encontró el material.
                    </p>

                    <p className="mt-1 text-sm text-[#684710]">
                      Puedes completar el formulario para solicitar
                      que la biblioteca considere adquirirlo.
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* FORMULARIO */}
          <section className="rounded-2xl border border-[#398F79] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-[#193C2A]">
                Registrar nueva solicitud
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Selecciona al usuario y completa los datos del material.
                La solicitud se registrará como pendiente.
              </p>
            </div>

            <SolicitudForm
              usuarios={usuarios}
              onSubmit={registrarSolicitud}
              onValidationError={(mensaje) =>
                mostrarAlerta(
                  'warning',
                  'Datos incompletos',
                  mensaje,
                )
              }
              onCancel={() => setAlerta(null)}
            />
          </section>
        </div>
      )}

      {/* HISTORIAL */}
      {vista === 'historial' && (
        <section className="space-y-4">

          <div>
            <h2 className="text-lg font-bold text-[#193C2A]">
              Historial de solicitudes
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Consulta las solicitudes registradas y actualiza su estado.
            </p>
          </div>

          {/* FILTROS DEL HISTORIAL */}
          <div className="rounded-xl border border-[#D8DED8] bg-white p-4 shadow-sm">

            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-[#263D30]">
                  Buscar y filtrar solicitudes
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Filtra por solicitante, material, estado o fecha.
                </p>
              </div>

              <span className="rounded-lg bg-[#E3EDE4] px-3 py-2 text-sm font-semibold text-[#285B43]">
                {solicitudesFiltradas.length} de {solicitudes.length} registros
              </span>
            </div>

            {/* BÚSQUEDA */}
            <div className="relative mb-4">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={busqueda}
                onChange={(evento) =>
                  setBusqueda(evento.target.value)
                }
                placeholder="Buscar por usuario, matrícula, material, autor o estado..."
                className="w-full rounded-lg border border-[#D8DED8] bg-[#FAFBF9] py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#548C67] focus:ring-2 focus:ring-[#548C67]/20"
              />
            </div>

            {/* FILTROS RÁPIDOS */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { valor: 'hoy', texto: 'Hoy' },
                { valor: 'semana', texto: 'Esta semana' },
                { valor: 'mes', texto: 'Este mes' },
                { valor: 'todos', texto: 'Todo' },
                { valor: 'personalizado', texto: 'Personalizado' },
              ].map((opcion) => (
                <button
                  key={opcion.valor}
                  type="button"
                  onClick={() =>
                    setFiltroFecha(opcion.valor as FiltroFecha)
                  }
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    filtroFecha === opcion.valor
                      ? 'border-[#285B43] bg-[#285B43] text-white shadow-sm'
                      : 'border-[#D8DED8] bg-[#F4F6F3] text-[#435449] hover:border-[#8BA994] hover:bg-[#E3EDE4]'
                  }`}
                >
                  {opcion.texto}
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

            {/* RANGO PERSONALIZADO */}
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
                    max={fechaFin || undefined}
                    onChange={(evento) =>
                      setFechaInicio(evento.target.value)
                    }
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
                    onChange={(evento) =>
                      setFechaFin(evento.target.value)
                    }
                    className="w-full rounded-lg border border-[#D8DED8] bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#548C67] focus:ring-2 focus:ring-[#548C67]/20"
                  />
                </div>
              </div>
            )}
          </div>

          {/* TABLA */}
          <div className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
            {solicitudesFiltradas.length > 0 ? (
              <SolicitudesTable
                solicitudes={solicitudesPaginadas}
                onCambiarEstado={cambiarEstado}
              />
            ) : (
              <div className="p-8 text-center">
                <Search
                  size={30}
                  className="mx-auto mb-3 text-gray-400"
                />

                <p className="font-semibold text-gray-700">
                  No se encontraron solicitudes.
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Intenta cambiar los filtros o el término de búsqueda.
                </p>
              </div>
            )}
          </div>

          {/* PAGINACIÓN */}
          {solicitudesFiltradas.length > 0 && (
            <div className="flex flex-col gap-3 rounded-xl border border-[#D8DED8] bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">

              <p className="text-sm text-gray-600">
                Mostrando{' '}
                <span className="font-semibold text-[#285B43]">
                  {(paginaActual - 1) * REGISTROS_POR_PAGINA + 1}
                </span>
                {' '}a{' '}
                <span className="font-semibold text-[#285B43]">
                  {Math.min(
                    paginaActual * REGISTROS_POR_PAGINA,
                    solicitudesFiltradas.length,
                  )}
                </span>
                {' '}de{' '}
                <span className="font-semibold text-[#285B43]">
                  {solicitudesFiltradas.length}
                </span>
                {' '}solicitudes
              </p>

              <div className="flex items-center justify-end gap-2">

                <button
                  type="button"
                  disabled={paginaActual === 1}
                  onClick={() =>
                    setPaginaActual((pagina) => pagina - 1)
                  }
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
                  onClick={() =>
                    setPaginaActual((pagina) => pagina + 1)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D8DED8] bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-[#E3EDE4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight size={16} />
                </button>

              </div>
            </div>
          )}

          <p className="text-sm font-medium text-gray-500">
            Solicitudes atendidas: {totalAtendidas}
          </p>
        </section>
      )}
    </section>
  )
}
