
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Plus,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Search,
  Filter,
  X,
} from 'lucide-react'

import { actividadesMock } from '../../services/mocks/actividades.mock'
import type {
  Actividad,
  TipoActividad,
} from '../../types/actividades.types'
import type { Usuario } from '../../types/usuarios.types'

import ActividadesTable from './components/ActividadesTable'

import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

import {
  EVENTO_USUARIOS_ACTUALIZADOS,
  leerUsuarios,
} from '../../utils/usuariosStorage'

const CLAVE_ACTIVIDADES = 'biblioteca_actividades'
const REGISTROS_POR_PAGINA = 10

const TIPOS_ACTIVIDAD: TipoActividad[] = [
  'Consulta de material',
  'Uso de computadora',
  'Estudio en sala',
  'Investigación',
  'Otra',
]

interface Alerta {
  type: AlertType
  title: string
  message: string
}

// OBTENER FECHA LOCAL EN FORMATO YYYY-MM-DD
function obtenerFechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

// CONVERTIR FECHA DEL HISTORIAL A FORMATO COMPARABLE
function convertirFechaActividad(fecha: string): string {
  const partes = fecha.split('/')

  if (partes.length !== 3) {
    return ''
  }

  const [dia, mes, anioOriginal] = partes

  if (!dia || !mes || !anioOriginal) {
    return ''
  }

  const anio =
    anioOriginal.length === 2
      ? `20${anioOriginal}`
      : anioOriginal

  return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
}

function leerActividades(): Actividad[] {
  try {
    const guardadas = localStorage.getItem(CLAVE_ACTIVIDADES)

    if (!guardadas) {
      return actividadesMock
    }

    return JSON.parse(guardadas) as Actividad[]
  } catch (error) {
    console.error('Error al leer actividades:', error)
    return actividadesMock
  }
}

function obtenerNombreCompleto(usuario: Usuario): string {
  return [
    usuario.nombre,
    usuario.apellido1,
    usuario.apellido2,
  ]
    .filter(Boolean)
    .join(' ')
}

export default function ActividadesPage() {
  const {
    mostrarNotificacion: registrarNotificacion,
  } = useNotificaciones()

  const { esAdmin, tienePermiso } = useAuth()

  // PERMISOS DEL MÓDULO
  const puedeVisualizar =
    esAdmin || tienePermiso('actividades', 'visualizar')

  const puedeRegistrar =
    esAdmin || tienePermiso('actividades', 'registrar')

  const [usuarios, setUsuarios] = useState<Usuario[]>(() =>
    leerUsuarios(),
  )

  const [actividades, setActividades] = useState<Actividad[]>(
    () => leerActividades(),
  )

  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  const [busquedaUsuario, setBusquedaUsuario] = useState('')
  const [usuarioSeleccionado, setUsuarioSeleccionado] =
    useState<Usuario | null>(null)

  const [tipoActividad, setTipoActividad] =
    useState<TipoActividad>('Consulta de material')

  const [descripcion, setDescripcion] = useState('')
  const [material, setMaterial] = useState('')

  // FILTROS DEL HISTORIAL
  const [busquedaHistorial, setBusquedaHistorial] = useState('')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const [alerta, setAlerta] = useState<Alerta | null>(null)

  // CERRAR EL FORMULARIO SI SE RETIRA EL PERMISO
  useEffect(() => {
    if (!puedeRegistrar) {
      setMostrarFormulario(false)
      setUsuarioSeleccionado(null)
      setBusquedaUsuario('')
      setDescripcion('')
      setMaterial('')
    }
  }, [puedeRegistrar])

  // ACTUALIZAR USUARIOS CUANDO CAMBIEN EN OTRO MÓDULO
  useEffect(() => {
    const actualizarUsuarios = () => {
      setUsuarios(leerUsuarios())
    }

    window.addEventListener(
      EVENTO_USUARIOS_ACTUALIZADOS,
      actualizarUsuarios,
    )

    window.addEventListener('storage', actualizarUsuarios)

    return () => {
      window.removeEventListener(
        EVENTO_USUARIOS_ACTUALIZADOS,
        actualizarUsuarios,
      )

      window.removeEventListener('storage', actualizarUsuarios)
    }
  }, [])

  // GUARDAR ACTIVIDADES
  useEffect(() => {
    localStorage.setItem(
      CLAVE_ACTIVIDADES,
      JSON.stringify(actividades),
    )
  }, [actividades])

  // MOSTRAR ALERTA Y REGISTRARLA EN LA CAMPANITA
  function mostrarAlerta(
    type: AlertType,
    title: string,
    message: string,
  ) {
    setAlerta({
      type,
      title,
      message,
    })

    registrarNotificacion(
      {
        tipo: type,
        titulo: title,
        mensaje: message,
      },
      {
        mostrarAviso: false,
      },
    )
  }

  // VERIFICAR PERMISO DE REGISTRO
  function validarPermisoRegistro(): boolean {
    if (esAdmin || tienePermiso('actividades', 'registrar')) {
      return true
    }

    mostrarAlerta(
      'error',
      'Acceso no autorizado',
      'No tienes permiso para registrar actividades. Solicita autorización al administrador del sistema.',
    )

    return false
  }

  // BÚSQUEDA DE USUARIOS ACTIVOS
  const usuariosEncontrados = useMemo(() => {
    const texto = busquedaUsuario.trim().toLowerCase()

    if (!texto || usuarioSeleccionado) {
      return []
    }

    return usuarios
      .filter((usuario) => {
        if (usuario.estado !== 'Activo') {
          return false
        }

        const nombre = obtenerNombreCompleto(usuario).toLowerCase()
        const matricula = usuario.matricula.toLowerCase()

        return (
          nombre.includes(texto) ||
          matricula.includes(texto)
        )
      })
      .slice(0, 8)
  }, [
    usuarios,
    busquedaUsuario,
    usuarioSeleccionado,
  ])

  // FILTRAR HISTORIAL POR TEXTO Y FECHAS
  const actividadesFiltradas = useMemo(() => {
    const texto = busquedaHistorial.trim().toLowerCase()

    return actividades.filter((actividad) => {
      const coincideBusqueda =
        !texto ||
        actividad.nombreCompleto.toLowerCase().includes(texto) ||
        actividad.matricula.toLowerCase().includes(texto) ||
        actividad.tipoActividad.toLowerCase().includes(texto) ||
        actividad.descripcion.toLowerCase().includes(texto) ||
        (actividad.material ?? '').toLowerCase().includes(texto)

      const fechaActividad = convertirFechaActividad(
        actividad.fecha,
      )

      const coincideFechaInicio =
        !fechaInicio ||
        (fechaActividad !== '' && fechaActividad >= fechaInicio)

      const coincideFechaFin =
        !fechaFin ||
        (fechaActividad !== '' && fechaActividad <= fechaFin)

      return (
        coincideBusqueda &&
        coincideFechaInicio &&
        coincideFechaFin
      )
    })
  }, [
    actividades,
    busquedaHistorial,
    fechaInicio,
    fechaFin,
  ])

  // CALCULAR PAGINACIÓN
  const totalPaginas = Math.max(
    1,
    Math.ceil(
      actividadesFiltradas.length / REGISTROS_POR_PAGINA,
    ),
  )

  const actividadesPaginadas = useMemo(() => {
    const inicio =
      (paginaActual - 1) * REGISTROS_POR_PAGINA

    return actividadesFiltradas.slice(
      inicio,
      inicio + REGISTROS_POR_PAGINA,
    )
  }, [actividadesFiltradas, paginaActual])

  const indiceInicial =
    actividadesFiltradas.length === 0
      ? 0
      : (paginaActual - 1) * REGISTROS_POR_PAGINA + 1

  const indiceFinal = Math.min(
    paginaActual * REGISTROS_POR_PAGINA,
    actividadesFiltradas.length,
  )

  // FILTRO: HOY
  function filtrarHoy() {
    const hoy = obtenerFechaLocal(new Date())

    setFechaInicio(hoy)
    setFechaFin(hoy)
    setPaginaActual(1)
  }

  // FILTRO: ESTA SEMANA
  function filtrarSemana() {
    const hoy = new Date()
    const diaSemana = hoy.getDay()

    const diferenciaLunes =
      diaSemana === 0 ? 6 : diaSemana - 1

    const lunes = new Date(hoy)
    lunes.setDate(hoy.getDate() - diferenciaLunes)

    setFechaInicio(obtenerFechaLocal(lunes))
    setFechaFin(obtenerFechaLocal(hoy))
    setPaginaActual(1)
  }

  // FILTRO: ESTE MES
  function filtrarMes() {
    const hoy = new Date()

    const primerDia = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      1,
    )

    setFechaInicio(obtenerFechaLocal(primerDia))
    setFechaFin(obtenerFechaLocal(hoy))
    setPaginaActual(1)
  }

  // MOSTRAR TODO EL HISTORIAL
  function mostrarTodoElHistorial() {
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  // LIMPIAR TODOS LOS FILTROS
  function limpiarFiltros() {
    setBusquedaHistorial('')
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  // ABRIR FORMULARIO
  function abrirFormulario() {
    if (!validarPermisoRegistro()) {
      return
    }

    setMostrarFormulario((actual) => !actual)
  }

  // SELECCIONAR USUARIO
  function seleccionarUsuario(usuario: Usuario) {
    if (!validarPermisoRegistro()) {
      return
    }

    setUsuarioSeleccionado(usuario)
    setBusquedaUsuario('')
    setAlerta(null)
  }

  // CAMBIAR USUARIO SELECCIONADO
  function quitarUsuarioSeleccionado() {
    if (!validarPermisoRegistro()) {
      return
    }

    setUsuarioSeleccionado(null)
    setBusquedaUsuario('')
  }

  // REGISTRAR ACTIVIDAD
  function registrarActividad(
    evento: FormEvent<HTMLFormElement>,
  ) {
    evento.preventDefault()

    // VALIDAR PERMISO ANTES DE CUALQUIER OPERACIÓN
    if (!validarPermisoRegistro()) {
      return
    }

    if (!usuarioSeleccionado) {
      mostrarAlerta(
        'warning',
        'Selecciona un usuario',
        'Primero debes buscar y seleccionar un usuario para registrar la actividad.',
      )
      return
    }

    if (usuarioSeleccionado.estado !== 'Activo') {
      mostrarAlerta(
        'error',
        'Usuario inactivo',
        'No puedes registrar actividades de un usuario inactivo.',
      )
      return
    }

    if (!descripcion.trim()) {
      mostrarAlerta(
        'warning',
        'Descripción obligatoria',
        'Debes escribir una descripción de la actividad antes de continuar.',
      )
      return
    }

    const ahora = new Date()

    const nuevaActividad: Actividad = {
      id: crypto.randomUUID(),

      usuarioId: usuarioSeleccionado.id,
      matricula: usuarioSeleccionado.matricula,
      nombreCompleto: obtenerNombreCompleto(
        usuarioSeleccionado,
      ),

      tipoActividad,
      descripcion: descripcion.trim(),
      material: material.trim() || undefined,

      fecha: ahora.toLocaleDateString('es-MX'),
      hora: ahora.toLocaleTimeString('es-MX'),
    }

    setActividades((actuales) => [
      nuevaActividad,
      ...actuales,
    ])

    setBusquedaHistorial('')
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)

    setDescripcion('')
    setMaterial('')
    setUsuarioSeleccionado(null)
    setBusquedaUsuario('')
    setMostrarFormulario(false)

    mostrarAlerta(
      'success',
      'Actividad registrada',
      'La actividad se registró correctamente en el historial de la biblioteca.',
    )
  }

  const rangoInvalido =
    fechaInicio !== '' &&
    fechaFin !== '' &&
    fechaInicio > fechaFin

  // PROTECCIÓN ADICIONAL DE VISUALIZACIÓN
  if (!puedeVisualizar) {
    return (
      <div className="rounded-2xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-bold text-[#244A35]">
          Acceso no autorizado
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          No tienes permiso para visualizar el módulo de actividades.
          Solicita autorización al administrador del sistema.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">

      {/* BOTÓN PARA DESPLEGAR EL FORMULARIO */}
      {puedeRegistrar && (
        <section className="overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-sm">
          <button
            type="button"
            onClick={abrirFormulario}
            aria-expanded={mostrarFormulario}
            className="flex w-full items-center justify-between gap-4 bg-[#E8F0E8] px-5 py-5 text-left transition hover:bg-[#DDEADD] sm:px-6"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#75BD7D] text-[#173F25] shadow-sm">
                <Plus size={25} strokeWidth={2.3} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#244A35]">
                  Registrar nueva actividad
                </h2>

                <p className="mt-1 text-sm text-[#526B58]">
                  {mostrarFormulario
                    ? 'Completa los datos para registrar una actividad.'
                    : 'Presiona aquí para abrir el formulario de registro.'}
                </p>
              </div>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#244A70] text-white shadow-sm transition hover:bg-[#1B3857]">
              {mostrarFormulario ? (
                <ChevronUp size={22} />
              ) : (
                <ChevronDown size={22} />
              )}
            </div>
          </button>

          {/* FORMULARIO DESPLEGABLE */}
          {mostrarFormulario && puedeRegistrar && (
            <div className="border-t border-[#D8DED8] p-5 sm:p-6">
              <div className="mb-6 border-b border-[#D8DED8] pb-4">
                <h3 className="text-lg font-semibold text-[#244A35]">
                  Datos de la actividad
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Completa los datos para registrar una actividad del usuario.
                </p>
              </div>

              <form
                onSubmit={registrarActividad}
                className="space-y-5"
              >
                {/* BUSCADOR DE USUARIO */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Usuario
                  </label>

                  {usuarioSeleccionado ? (
                    <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#548CC7] bg-[#78A9DF]/15 p-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="font-semibold text-[#173D69]">
                          {obtenerNombreCompleto(
                            usuarioSeleccionado,
                          )}
                        </p>

                        <p className="mt-1 text-sm text-[#31577D]">
                          {usuarioSeleccionado.matricula} ·{' '}
                          {usuarioSeleccionado.tipoUsuario}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={quitarUsuarioSeleccionado}
                        className="rounded-lg border border-[#548CC7] bg-white px-4 py-2 text-sm font-semibold text-[#244A70] transition hover:bg-[#78A9DF]/20"
                      >
                        Cambiar usuario
                      </button>
                    </div>
                  ) : (
                    <>
                      <input
                        type="search"
                        value={busquedaUsuario}
                        onChange={(evento) =>
                          setBusquedaUsuario(evento.target.value)
                        }
                        placeholder="Buscar por nombre o matrícula..."
                        className="w-full rounded-xl border border-[#C8D8E7] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
                      />

                      {busquedaUsuario.trim() && (
                        <div className="mt-3 space-y-2">
                          {usuariosEncontrados.length === 0 ? (
                            <p className="rounded-xl border border-[#C69A32] bg-[#E8BD55]/20 p-4 text-sm text-[#62420A]">
                              No se encontraron usuarios activos.
                            </p>
                          ) : (
                            usuariosEncontrados.map((usuario) => (
                              <button
                                key={usuario.id}
                                type="button"
                                onClick={() =>
                                  seleccionarUsuario(usuario)
                                }
                                className="block w-full rounded-xl border border-[#D8DED8] bg-white p-4 text-left transition hover:border-[#548CC7] hover:bg-[#78A9DF]/10"
                              >
                                <span className="block font-semibold text-gray-800">
                                  {obtenerNombreCompleto(usuario)}
                                </span>

                                <span className="mt-1 block text-sm text-gray-500">
                                  {usuario.matricula} ·{' '}
                                  {usuario.tipoUsuario}
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* TIPO DE ACTIVIDAD */}
                <div>
                  <label
                    htmlFor="tipoActividad"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Tipo de actividad
                  </label>

                  <select
                    id="tipoActividad"
                    value={tipoActividad}
                    onChange={(evento) =>
                      setTipoActividad(
                        evento.target.value as TipoActividad,
                      )
                    }
                    className="w-full rounded-xl border border-[#C8D8E7] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
                  >
                    {TIPOS_ACTIVIDAD.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo}
                      </option>
                    ))}
                  </select>
                </div>

                {/* DESCRIPCIÓN */}
                <div>
                  <label
                    htmlFor="descripcion"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Descripción
                  </label>

                  <textarea
                    id="descripcion"
                    value={descripcion}
                    onChange={(evento) =>
                      setDescripcion(evento.target.value)
                    }
                    rows={3}
                    placeholder="Describe qué actividad realizó..."
                    className="w-full rounded-xl border border-[#C8D8E7] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
                  />
                </div>

                {/* MATERIAL */}
                <div>
                  <label
                    htmlFor="material"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Material consultado (opcional)
                  </label>

                  <input
                    id="material"
                    type="text"
                    value={material}
                    onChange={(evento) =>
                      setMaterial(evento.target.value)
                    }
                    placeholder="Título del libro o material..."
                    className="w-full rounded-xl border border-[#C8D8E7] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
                  />
                </div>

                {/* BOTONES */}
                <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#D8DED8] pt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setMostrarFormulario(false)}
                    className="rounded-xl border border-[#D8DED8] bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-[#F2F5F0]"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-[#244A70] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B3857]"
                  >
                    Registrar actividad
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      )}

      {/* HISTORIAL */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#244A35]">
            Historial de actividades
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Consulta las actividades registradas por fecha, usuario o tipo de actividad.
          </p>
        </div>

        {/* PANEL DE FILTROS */}
        <div className="space-y-4 rounded-2xl border border-[#D8DED8] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#78A9DF]/25 text-[#244A70]">
              <Filter size={20} />
            </div>

            <div>
              <h3 className="font-semibold text-[#244A35]">
                Filtros de búsqueda
              </h3>

              <p className="text-xs text-gray-500">
                Selecciona un periodo o establece tus propias fechas.
              </p>
            </div>
          </div>

          {/* FILTROS RÁPIDOS */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={filtrarHoy}
              className="rounded-lg border border-[#4D9B59] bg-[#75BD7D] px-4 py-2 text-sm font-semibold text-[#173F25] transition hover:bg-[#65AE6D]"
            >
              Hoy
            </button>

            <button
              type="button"
              onClick={filtrarSemana}
              className="rounded-lg border border-[#548CC7] bg-[#78A9DF] px-4 py-2 text-sm font-semibold text-[#173D69] transition hover:bg-[#6799D1]"
            >
              Esta semana
            </button>

            <button
              type="button"
              onClick={filtrarMes}
              className="rounded-lg border border-[#C69A32] bg-[#E8BD55] px-4 py-2 text-sm font-semibold text-[#62420A] transition hover:bg-[#DDB247]"
            >
              Este mes
            </button>

            <button
              type="button"
              onClick={mostrarTodoElHistorial}
              className="rounded-lg border border-[#D8DED8] bg-[#F2F5F0] px-4 py-2 text-sm font-semibold text-[#405448] transition hover:bg-[#E5EBE3]"
            >
              Todo el historial
            </button>
          </div>

          {/* RANGO PERSONALIZADO */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fechaInicio"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Fecha inicial
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#548CC7]"
                />

                <input
                  id="fechaInicio"
                  type="date"
                  value={fechaInicio}
                  max={fechaFin || undefined}
                  onChange={(evento) => {
                    setFechaInicio(evento.target.value)
                    setPaginaActual(1)
                  }}
                  className="w-full rounded-xl border border-[#C8D8E7] bg-white py-3 pl-10 pr-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="fechaFin"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Fecha final
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#548CC7]"
                />

                <input
                  id="fechaFin"
                  type="date"
                  min={fechaInicio || undefined}
                  value={fechaFin}
                  onChange={(evento) => {
                    setFechaFin(evento.target.value)
                    setPaginaActual(1)
                  }}
                  className="w-full rounded-xl border border-[#C8D8E7] bg-white py-3 pl-10 pr-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
                />
              </div>
            </div>
          </div>

          {/* BÚSQUEDA POR TEXTO */}
          <div>
            <label
              htmlFor="busquedaHistorial"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Buscar actividad
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="busquedaHistorial"
                type="search"
                value={busquedaHistorial}
                onChange={(evento) => {
                  setBusquedaHistorial(evento.target.value)
                  setPaginaActual(1)
                }}
                placeholder="Buscar por usuario, matrícula, actividad o material..."
                className="w-full rounded-xl border border-[#C8D8E7] bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
              />
            </div>
          </div>

          {/* LIMPIAR FILTROS */}
          <div className="flex justify-end border-t border-[#D8DED8] pt-4">
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#244A70] transition hover:bg-[#78A9DF]/15"
            >
              <X size={17} />
              Limpiar filtros
            </button>
          </div>
        </div>

        {/* AVISO DE RANGO INCORRECTO */}
        {rangoInvalido && (
          <div className="rounded-xl border border-[#C76B65] bg-[#E58D79]/20 p-4 text-sm font-medium text-[#682D23]">
            La fecha inicial no puede ser posterior a la fecha final.
          </div>
        )}

        {/* CONTADOR DE REGISTROS */}
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#D8DED8] bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center">
          <p className="text-sm text-[#526B58]">
            Mostrando{' '}
            <span className="font-bold text-[#244A35]">
              {rangoInvalido ? 0 : indiceInicial}–{rangoInvalido ? 0 : indiceFinal}
            </span>{' '}
            de{' '}
            <span className="font-bold text-[#244A35]">
              {rangoInvalido ? 0 : actividadesFiltradas.length}
            </span>{' '}
            actividades
          </p>

          <span className="w-fit rounded-full bg-[#78A9DF]/25 px-3 py-1 text-sm font-semibold text-[#173D69]">
            {actividades.length} registros totales
          </span>
        </div>

        {/* TABLA */}
        <ActividadesTable
          actividades={rangoInvalido ? [] : actividadesPaginadas}
          busqueda={busquedaHistorial}
        />

        {/* PAGINACIÓN */}
        {!rangoInvalido &&
          actividadesFiltradas.length > REGISTROS_POR_PAGINA && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#D8DED8] bg-white px-4 py-4 shadow-sm sm:flex-row">
              <p className="text-sm text-gray-500">
                Página{' '}
                <span className="font-semibold text-[#244A35]">
                  {paginaActual}
                </span>{' '}
                de{' '}
                <span className="font-semibold text-[#244A35]">
                  {totalPaginas}
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPaginaActual((actual) =>
                      Math.max(1, actual - 1),
                    )
                  }
                  disabled={paginaActual === 1}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D8DED8] bg-white px-4 py-2 text-sm font-semibold text-[#244A35] transition hover:bg-[#E8F0E8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Anterior
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPaginaActual((actual) =>
                      Math.min(totalPaginas, actual + 1),
                    )
                  }
                  disabled={paginaActual === totalPaginas}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#244A70] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1B3857] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
      </section>

      {/* NOTIFICACIÓN GENERAL */}
      {alerta && (
        <AlertMessage
          type={alerta.type}
          title={alerta.title}
          message={alerta.message}
          onClose={() => setAlerta(null)}
        />
      )}
    </div>
  )
}
