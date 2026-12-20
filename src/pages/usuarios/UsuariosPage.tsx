
import { useEffect, useState } from 'react'
import {
  Search,
  UserPlus,
  X,
  Power,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from 'lucide-react'

import { usuariosMock } from '../../services/mocks/usuarios.mock'
import UserTable from './components/UserTable'
import UserForm from './components/UserForm'

import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

import type { Usuario } from '../../types/usuarios.types'
import type { HistorialUsuario } from '../../types/historialUsuario.types'
import { guardarUsuarios } from '../../utils/usuariosStorage'

type ModalMode = 'crear' | 'editar' | 'consultar' | null

type DatosUsuario = Omit<Usuario, 'id'>

type FiltroFecha =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todo'
  | 'personalizado'

type AccionUsuarios =
  | 'visualizar'
  | 'registrar'
  | 'editar'
  | 'eliminar'

interface Alerta {
  type: AlertType
  title: string
  message: string
}

const REGISTROS_POR_PAGINA = 10

const STORAGE_USUARIOS = 'biblioteca_usuarios'
const STORAGE_HISTORIAL = 'biblioteca_historial_usuarios'

export default function UsuariosPage() {
  const {
    mostrarNotificacion: registrarNotificacion,
  } = useNotificaciones()

  const { tienePermiso } = useAuth()

  // PERMISOS DE LA CUENTA ACTUAL
  const puedeVisualizar = tienePermiso('usuarios', 'visualizar')
  const puedeRegistrar = tienePermiso('usuarios', 'registrar')
  const puedeEditar = tienePermiso('usuarios', 'editar')

  // LEER USUARIOS GUARDADOS
  function leerUsuarios(): Usuario[] {
    try {
      const guardados = localStorage.getItem(STORAGE_USUARIOS)

      if (guardados) {
        const usuariosGuardados = JSON.parse(guardados)

        return Array.isArray(usuariosGuardados)
          ? usuariosGuardados as Usuario[]
          : usuariosMock
      }

      return usuariosMock
    } catch {
      return usuariosMock
    }
  }

  // LEER HISTORIAL GUARDADO
  function leerHistorial(): HistorialUsuario[] {
    try {
      const guardados = localStorage.getItem(STORAGE_HISTORIAL)

      if (!guardados) {
        return []
      }

      const historialGuardado = JSON.parse(guardados)

      return Array.isArray(historialGuardado)
        ? historialGuardado as HistorialUsuario[]
        : []
    } catch {
      return []
    }
  }

  // ESTADO DE USUARIOS
  const [usuarios, setUsuarios] = useState<Usuario[]>(leerUsuarios)

  // ESTADO DEL HISTORIAL
  const [historial, setHistorial] =
    useState<HistorialUsuario[]>(leerHistorial)

  // GUARDAR USUARIOS AUTOMÁTICAMENTE
  // SOLO SI LA CUENTA TIENE PERMISO DE REGISTRO O EDICIÓN
  useEffect(() => {
    if (!puedeRegistrar && !puedeEditar) return

    guardarUsuarios(usuarios)
  }, [usuarios, puedeRegistrar, puedeEditar])

  // GUARDAR HISTORIAL AUTOMÁTICAMENTE
  // SOLO SI LA CUENTA PUEDE REALIZAR CAMBIOS
  useEffect(() => {
    if (!puedeRegistrar && !puedeEditar) return

    try {
      localStorage.setItem(
        STORAGE_HISTORIAL,
        JSON.stringify(historial),
      )
    } catch (error) {
      console.error(
        'No se pudo guardar el historial de usuarios:',
        error,
      )
    }
  }, [historial, puedeRegistrar, puedeEditar])

  // BÚSQUEDA Y FILTROS
  const [busqueda, setBusqueda] = useState('')
  const [tipoUsuario, setTipoUsuario] = useState('')

  // PAGINACIÓN DE USUARIOS
  const [paginaUsuarios, setPaginaUsuarios] = useState(1)

  // PAGINACIÓN DEL HISTORIAL
  const [paginaHistorial, setPaginaHistorial] = useState(1)

  // FILTROS DE FECHA DEL HISTORIAL
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('todo')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')

  // MODALES
  const [modalMode, setModalMode] = useState<ModalMode>(null)

  const [usuarioSeleccionado, setUsuarioSeleccionado] =
    useState<Usuario | null>(null)

  // ALERTAS PERSONALIZADAS
  const [alerta, setAlerta] = useState<Alerta | null>(null)

  // CONFIRMACIÓN DE CAMBIO DE ESTADO
  const [usuarioPendiente, setUsuarioPendiente] =
    useState<Usuario | null>(null)

  // MOSTRAR ALERTA Y REGISTRAR NOTIFICACIÓN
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
        tipo: type === 'success' ? 'success' : 'error',
        titulo: title,
        mensaje: message,
      },
      { mostrarAviso: false },
    )
  }

  // VALIDAR PERMISOS ANTES DE CUALQUIER OPERACIÓN
  function validarPermiso(accion: AccionUsuarios): boolean {
    if (tienePermiso('usuarios', accion)) {
      return true
    }

    mostrarAlerta(
      'error',
      'Acción no autorizada',
      'Tu cuenta no tiene permiso para realizar esta operación. Solicita autorización al administrador.',
    )

    return false
  }

  // OBTENER NOMBRE COMPLETO
  function obtenerNombreCompleto(usuario: Usuario) {
    return [
      usuario.nombre,
      usuario.apellido1,
      usuario.apellido2,
    ]
      .filter((parte) => parte?.trim())
      .join(' ')
  }

  // NORMALIZAR TEXTO PARA COMPARAR
  function normalizarDato(valor?: string) {
    return (valor ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  }

  // OBTENER FECHA LOCAL EN FORMATO YYYY-MM-DD
  function obtenerFechaLocal(fecha: Date) {
    const anio = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')

    return `${anio}-${mes}-${dia}`
  }

  // OBTENER FECHA DE UN MOVIMIENTO
  function obtenerFechaMovimiento(fecha: string) {
    if (!fecha) return ''

    const fechaSimple = fecha.match(/^(\d{4})-(\d{2})-(\d{2})$/)

    if (fechaSimple) {
      return fecha
    }

    const fechaMexicana = fecha.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})/,
    )

    if (fechaMexicana) {
      const [, dia, mes, anio] = fechaMexicana

      return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
    }

    const fechaConvertida = new Date(fecha)

    if (Number.isNaN(fechaConvertida.getTime())) {
      return ''
    }

    return obtenerFechaLocal(fechaConvertida)
  }

  // CAMBIAR FILTRO RÁPIDO
  function cambiarFiltroFecha(
    filtro: 'hoy' | 'semana' | 'mes' | 'todo',
  ) {
    setFiltroFecha(filtro)
    setFechaInicio('')
    setFechaFin('')
    setPaginaHistorial(1)
  }

  // BUSCAR Y FILTRAR USUARIOS
  const usuariosFiltrados = usuarios.filter((usuario) => {
    const texto = normalizarDato(busqueda)

    const nombreCompleto = normalizarDato(
      obtenerNombreCompleto(usuario),
    )

    const coincideBusqueda =
      nombreCompleto.includes(texto) ||
      normalizarDato(usuario.matricula).includes(texto) ||
      normalizarDato(usuario.identificador).includes(texto)

    const coincideTipo =
      tipoUsuario === '' ||
      usuario.tipoUsuario === tipoUsuario

    return coincideBusqueda && coincideTipo
  })

  // PAGINACIÓN DE USUARIOS
  const totalPaginasUsuarios = Math.max(
    1,
    Math.ceil(usuariosFiltrados.length / REGISTROS_POR_PAGINA),
  )

  const usuariosPaginados = usuariosFiltrados.slice(
    (paginaUsuarios - 1) * REGISTROS_POR_PAGINA,
    paginaUsuarios * REGISTROS_POR_PAGINA,
  )

  // FILTRAR HISTORIAL POR FECHA
  const historialFiltrado = historial.filter((movimiento) => {
    if (filtroFecha === 'todo') {
      return true
    }

    const fechaMovimiento = obtenerFechaMovimiento(movimiento.fecha)

    if (!fechaMovimiento) return false

    const hoy = new Date()
    const hoyFormato = obtenerFechaLocal(hoy)

    if (filtroFecha === 'hoy') {
      return fechaMovimiento === hoyFormato
    }

    if (filtroFecha === 'semana') {
      const lunes = new Date(hoy)
      const diaSemana = hoy.getDay()
      const diferencia = diaSemana === 0 ? 6 : diaSemana - 1

      lunes.setDate(hoy.getDate() - diferencia)

      const fechaLunes = obtenerFechaLocal(lunes)

      return (
        fechaMovimiento >= fechaLunes &&
        fechaMovimiento <= hoyFormato
      )
    }

    if (filtroFecha === 'mes') {
      return (
        fechaMovimiento.substring(0, 7) ===
        hoyFormato.substring(0, 7)
      )
    }

    if (filtroFecha === 'personalizado') {
      if (fechaInicio && fechaMovimiento < fechaInicio) {
        return false
      }

      if (fechaFin && fechaMovimiento > fechaFin) {
        return false
      }
    }

    return true
  })

  // PAGINACIÓN DEL HISTORIAL
  const totalPaginasHistorial = Math.max(
    1,
    Math.ceil(historialFiltrado.length / REGISTROS_POR_PAGINA),
  )

  const historialPaginado = historialFiltrado.slice(
    (paginaHistorial - 1) * REGISTROS_POR_PAGINA,
    paginaHistorial * REGISTROS_POR_PAGINA,
  )

  // REGISTRAR MOVIMIENTO EN EL HISTORIAL
  function registrarMovimiento(
    usuario: Usuario,
    tipoMovimiento: HistorialUsuario['tipoMovimiento'],
    descripcion: string,
  ) {
    const nuevoMovimiento: HistorialUsuario = {
      id: crypto.randomUUID(),
      usuarioId: usuario.id,
      nombreUsuario: obtenerNombreCompleto(usuario),
      tipoMovimiento,
      descripcion,
      fecha: new Date().toISOString(),
    }

    setHistorial((actual) => [
      nuevoMovimiento,
      ...actual,
    ])

    setPaginaHistorial(1)
  }

  // ABRIR MODAL PARA CREAR
  function abrirCrear() {
    if (!validarPermiso('registrar')) return

    setUsuarioSeleccionado(null)
    setModalMode('crear')
  }

  // ABRIR MODAL PARA CONSULTAR
  function abrirConsultar(usuario: Usuario) {
    if (!validarPermiso('visualizar')) return

    setUsuarioSeleccionado(usuario)
    setModalMode('consultar')
  }

  // ABRIR MODAL PARA EDITAR
  function abrirEditar(usuario: Usuario) {
    if (!validarPermiso('editar')) return

    setUsuarioSeleccionado(usuario)
    setModalMode('editar')
  }

  // CERRAR MODAL
  function cerrarModal() {
    setModalMode(null)
    setUsuarioSeleccionado(null)
  }

  // VALIDAR DATOS REPETIDOS
  function validarDuplicados(
    datos: DatosUsuario,
  ): string | null {
    const matricula = normalizarDato(datos.matricula)
    const identificador = normalizarDato(datos.identificador)
    const codigoRfid = normalizarDato(datos.codigoRfid)

    const usuarioDuplicado = usuarios.find((usuario) => {
      if (
        modalMode === 'editar' &&
        usuarioSeleccionado &&
        usuario.id === usuarioSeleccionado.id
      ) {
        return false
      }

      const matriculaDuplicada =
        matricula !== '' &&
        normalizarDato(usuario.matricula) === matricula

      const identificadorDuplicado =
        identificador !== '' &&
        normalizarDato(usuario.identificador) === identificador

      const rfidDuplicado =
        codigoRfid !== '' &&
        normalizarDato(usuario.codigoRfid) === codigoRfid

      return matriculaDuplicada || identificadorDuplicado || rfidDuplicado
    })

    if (!usuarioDuplicado) {
      return null
    }

    const nombreDuplicado =
      obtenerNombreCompleto(usuarioDuplicado)

    if (
      matricula !== '' &&
      normalizarDato(usuarioDuplicado.matricula) === matricula
    ) {
      return `La matrícula "${datos.matricula}" ya está registrada. Pertenece a ${nombreDuplicado}.`
    }

    if (
      identificador !== '' &&
      normalizarDato(usuarioDuplicado.identificador) === identificador
    ) {
      return `El identificador "${datos.identificador}" ya está registrado. Pertenece a ${nombreDuplicado}.`
    }

    return `El código RFID "${datos.codigoRfid}" ya está asignado a ${nombreDuplicado}.`
  }

  // REGISTRAR O EDITAR USUARIO
  function guardarUsuario(datos: DatosUsuario) {
    // VALIDAR AUTORIZACIÓN ANTES DE MODIFICAR INFORMACIÓN
    if (modalMode === 'editar') {
      if (!validarPermiso('editar')) return
    } else if (modalMode === 'crear') {
      if (!validarPermiso('registrar')) return
    } else {
      return
    }

    const mensajeDuplicado = validarDuplicados(datos)

    if (mensajeDuplicado) {
      mostrarAlerta(
        'error',
        'No se puede guardar el usuario',
        mensajeDuplicado,
      )

      return
    }

    if (modalMode === 'editar' && usuarioSeleccionado) {
      const usuarioAnterior = usuarioSeleccionado

      const campos: (keyof DatosUsuario)[] = [
        'nombre',
        'apellido1',
        'apellido2',
        'matricula',
        'semestre',
        'tipoUsuario',
        'carreraArea',
        'identificador',
        'genero',
        'estado',
        'codigoRfid',
      ]

      const nombresCampos: Record<
        keyof DatosUsuario,
        string
      > = {
        nombre: 'nombre',
        apellido1: 'primer apellido',
        apellido2: 'segundo apellido',
        matricula: 'matrícula',
        semestre: 'semestre',
        tipoUsuario: 'tipo de usuario',
        carreraArea: 'carrera o área',
        identificador: 'identificador',
        genero: 'género',
        estado: 'estado',
        codigoRfid: 'código RFID',
      }

      const camposModificados = campos.filter(
        (campo) =>
          usuarioAnterior[campo] !== datos[campo],
      )

      const usuarioActualizado: Usuario = {
        ...datos,
        id: usuarioAnterior.id,
      }

      setUsuarios((actuales) =>
        actuales.map((usuario) =>
          usuario.id === usuarioAnterior.id
            ? usuarioActualizado
            : usuario,
        ),
      )

      if (camposModificados.length > 0) {
        const descripcion = camposModificados
          .map((campo) => nombresCampos[campo])
          .join(', ')

        registrarMovimiento(
          usuarioActualizado,
          'Edición',
          `Se modificaron los siguientes datos: ${descripcion}.`,
        )
      }

      cerrarModal()

      mostrarAlerta(
        'success',
        'Usuario actualizado',
        'Los datos del usuario se actualizaron correctamente.',
      )

      return
    }

    const nuevoUsuario: Usuario = {
      ...datos,
      id: Date.now(),
    }

    setUsuarios((actuales) => [
      ...actuales,
      nuevoUsuario,
    ])

    setPaginaUsuarios(1)

    registrarMovimiento(
      nuevoUsuario,
      'Registro',
      'Se registró un nuevo usuario en el sistema.',
    )

    cerrarModal()

    mostrarAlerta(
      'success',
      'Usuario registrado',
      'El usuario se registró correctamente en el sistema.',
    )
  }

  // SOLICITAR CONFIRMACIÓN DE CAMBIO DE ESTADO
  function cambiarEstado(usuario: Usuario) {
    if (!validarPermiso('editar')) return

    setUsuarioPendiente(usuario)
  }

  // CONFIRMAR ACTIVACIÓN O DESACTIVACIÓN
  function confirmarCambioEstado() {
    if (!usuarioPendiente) return

    // VOLVER A VALIDAR ANTES DE REALIZAR EL CAMBIO
    if (!validarPermiso('editar')) {
      setUsuarioPendiente(null)
      return
    }

    const usuario = usuarioPendiente

    const nuevoEstado =
      usuario.estado === 'Activo'
        ? 'Inactivo'
        : 'Activo'

    const usuarioActualizado: Usuario = {
      ...usuario,
      estado: nuevoEstado,
    }

    setUsuarios((actuales) =>
      actuales.map((item) =>
        item.id === usuario.id
          ? usuarioActualizado
          : item,
      ),
    )

    registrarMovimiento(
      usuarioActualizado,
      'Estado',
      `El usuario cambió de estado ${usuario.estado} a ${nuevoEstado}.`,
    )

    setUsuarioPendiente(null)

    mostrarAlerta(
      'success',
      nuevoEstado === 'Activo'
        ? 'Usuario activado'
        : 'Usuario desactivado',
      `${obtenerNombreCompleto(usuario)} ahora se encuentra ${nuevoEstado.toLowerCase()}.`,
    )
  }

  // BLOQUEAR LA PÁGINA SI NO TIENE PERMISO DE VISUALIZACIÓN
  if (!puedeVisualizar) {
    return (
      <section className="rounded-xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Power size={26} />
        </div>

        <h2 className="text-lg font-semibold text-[#263B30]">
          Acceso no autorizado
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
          Tu cuenta no tiene permiso para visualizar el módulo de
          usuarios. Solicita autorización al administrador del sistema.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {puedeRegistrar && (
          <button
            type="button"
            onClick={abrirCrear}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244A70] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B3857]"
          >
            <UserPlus size={18} />
            Registrar usuario
          </button>
        )}
      </div>

      {/* BÚSQUEDA Y FILTROS DE USUARIOS */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#D8DED8] bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(event) => {
              setBusqueda(event.target.value)
              setPaginaUsuarios(1)
            }}
            placeholder="Buscar por nombre, matrícula o identificador..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
          />
        </div>

        <select
          value={tipoUsuario}
          onChange={(event) => {
            setTipoUsuario(event.target.value)
            setPaginaUsuarios(1)
          }}
          className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
        >
          <option value="">Todos los usuarios</option>
          <option value="Alumno">Alumnos</option>
          <option value="Docente">Docentes</option>
          <option value="Administrativo">Administrativos</option>
          <option value="Visitante">Visitantes</option>
        </select>
      </div>

      {/* TABLA DE USUARIOS */}
      <div className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
        <UserTable
          usuarios={usuariosPaginados}
          onConsultar={abrirConsultar}
          onEditar={abrirEditar}
          onCambiarEstado={cambiarEstado}
          puedeEditar={puedeEditar}
        />
      </div>

      {/* PAGINACIÓN DE USUARIOS */}
      <div className="rounded-xl border border-[#D8DED8] bg-white px-4 py-3 shadow-sm">
        <Paginacion
          paginaActual={paginaUsuarios}
          totalPaginas={totalPaginasUsuarios}
          totalRegistros={usuariosFiltrados.length}
          porPagina={REGISTROS_POR_PAGINA}
          onCambiarPagina={setPaginaUsuarios}
          color="azul"
        />
      </div>

      {/* HISTORIAL DE USUARIOS */}
      <div className="space-y-4 rounded-xl border border-[#D8DED8] bg-white p-5 shadow-sm">

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-[#263B30]">
              Historial de usuarios
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Registro de altas, modificaciones y cambios de estado.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#E8BD55] px-3 py-1 text-sm font-semibold text-[#62420A]">
            {historialFiltrado.length} movimientos
          </span>
        </div>

        {/* FILTROS DE FECHA */}
        <div className="space-y-4 rounded-xl border border-[#D8DED8] bg-[#F2F5F0] p-4">

          <div className="flex items-center gap-2">
            <CalendarDays size={19} className="text-[#315F86]" />

            <h3 className="text-sm font-semibold text-[#263B30]">
              Filtrar movimientos por fecha
            </h3>
          </div>

          {/* FILTROS RÁPIDOS */}
          <div className="flex flex-wrap gap-2">
            {[
              { valor: 'hoy', texto: 'Hoy' },
              { valor: 'semana', texto: 'Esta semana' },
              { valor: 'mes', texto: 'Este mes' },
              { valor: 'todo', texto: 'Todo el historial' },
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

          {/* RANGO PERSONALIZADO */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">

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
                  setPaginaHistorial(1)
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
                  setPaginaHistorial(1)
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
                ? 'Mostrando movimientos del rango seleccionado.'
                : filtroFecha === 'hoy'
                  ? 'Mostrando movimientos de hoy.'
                  : filtroFecha === 'semana'
                    ? 'Mostrando movimientos de esta semana.'
                    : filtroFecha === 'mes'
                      ? 'Mostrando movimientos de este mes.'
                      : 'Mostrando todos los movimientos registrados.'}
            </p>

            <span className="rounded-full bg-[#78A9DF] px-3 py-1 text-xs font-bold text-[#173D69]">
              {historialFiltrado.length} resultados
            </span>

          </div>
        </div>

        {/* RESULTADOS DEL HISTORIAL */}
        {historialFiltrado.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#C69A32] bg-[#FFF7DF] p-6 text-center">
            <p className="text-sm font-medium text-[#684710]">
              {historial.length === 0
                ? 'Aún no hay movimientos registrados.'
                : 'No se encontraron movimientos para las fechas seleccionadas.'}
            </p>

            <p className="mt-1 text-xs text-[#80652D]">
              {historial.length === 0
                ? 'Los registros aparecerán aquí cuando se realicen cambios.'
                : 'Prueba con otro periodo o selecciona todo el historial.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-[#D8DED8]">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-[#35413A] bg-[#35413A] text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      Usuario
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Movimiento
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Descripción
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Fecha y hora
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {historialPaginado.map((movimiento, indice) => (
                    <tr
                      key={movimiento.id}
                      className={`border-b border-[#E1E6E0] transition hover:bg-[#E9EEE8] ${
                        indice % 2 === 0
                          ? 'bg-white'
                          : 'bg-[#F4F6F3]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#263B30]">
                          {movimiento.nombreUsuario}
                        </p>

                        <p className="text-xs text-gray-500">
                          ID: {movimiento.usuarioId}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            movimiento.tipoMovimiento === 'Registro'
                              ? 'bg-[#75BD7D] text-[#173F25]'
                              : movimiento.tipoMovimiento === 'Edición'
                                ? 'bg-[#78A9DF] text-[#173D69]'
                                : 'bg-[#E8BD55] text-[#62420A]'
                          }`}
                        >
                          {movimiento.tipoMovimiento}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-gray-700">
                        {movimiento.descripcion}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {new Date(
                          movimiento.fecha,
                        ).toLocaleString('es-MX')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINACIÓN DEL HISTORIAL */}
            <div className="border-t border-[#E1E6E0] pt-4">
              <Paginacion
                paginaActual={paginaHistorial}
                totalPaginas={totalPaginasHistorial}
                totalRegistros={historialFiltrado.length}
                porPagina={REGISTROS_POR_PAGINA}
                onCambiarPagina={setPaginaHistorial}
                color="dorado"
              />
            </div>
          </>
        )}
      </div>

      {/* MODAL DE REGISTRO, EDICIÓN O CONSULTA */}
      {modalMode && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#D8DED8] bg-[#F2F5F0] px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[#263B30]">
                  {modalMode === 'crear' && 'Registrar usuario'}
                  {modalMode === 'editar' && 'Editar usuario'}
                  {modalMode === 'consultar' && 'Datos del usuario'}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {modalMode === 'consultar'
                    ? 'Información registrada del usuario.'
                    : 'Completa los datos del usuario.'}
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarModal}
                aria-label="Cerrar"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-6">
              {(modalMode === 'crear' ||
                modalMode === 'editar') && (
                <UserForm
                  key={`${modalMode}-${usuarioSeleccionado?.id ?? 'nuevo'}`}
                  usuarioInicial={
                    usuarioSeleccionado ?? undefined
                  }
                  onSubmit={guardarUsuario}
                  onCancel={cerrarModal}
                />
              )}

              {modalMode === 'consultar' &&
                usuarioSeleccionado && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Dato
                      label="Matrícula"
                      valor={usuarioSeleccionado.matricula}
                    />

                    <Dato
                      label="Nombre"
                      valor={usuarioSeleccionado.nombre}
                    />

                    <Dato
                      label="Primer apellido"
                      valor={usuarioSeleccionado.apellido1}
                    />

                    <Dato
                      label="Segundo apellido"
                      valor={usuarioSeleccionado.apellido2}
                    />

                    <Dato
                      label="Tipo de usuario"
                      valor={usuarioSeleccionado.tipoUsuario}
                    />

                    <Dato
                      label="Semestre"
                      valor={
                        usuarioSeleccionado.semestre?.toString() ??
                        'No aplica'
                      }
                    />

                    <Dato
                      label="Carrera o área"
                      valor={usuarioSeleccionado.carreraArea}
                    />

                    <Dato
                      label="Identificador"
                      valor={usuarioSeleccionado.identificador}
                    />

                    <Dato
                      label="Género"
                      valor={usuarioSeleccionado.genero}
                    />

                    <Dato
                      label="Estado"
                      valor={usuarioSeleccionado.estado}
                    />

                    <Dato
                      label="Código RFID"
                      valor={usuarioSeleccionado.codigoRfid}
                    />

                    <div className="flex justify-end sm:col-span-2">
                      <button
                        type="button"
                        onClick={cerrarModal}
                        className="rounded-lg bg-[#E8ECE7] px-4 py-2.5 text-sm font-semibold text-[#35413A] transition hover:bg-[#DCE3DA]"
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMACIÓN PERSONALIZADA DE ESTADO */}
      {usuarioPendiente && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#C69A32] bg-white p-6 shadow-2xl">

            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-[#E8BD55] text-[#62420A]">
              <Power size={24} />
            </div>

            <h2 className="text-xl font-semibold text-[#263B30]">
              {usuarioPendiente.estado === 'Activo'
                ? '¿Desactivar usuario?'
                : '¿Activar usuario?'}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              ¿Deseas{' '}
              {usuarioPendiente.estado === 'Activo'
                ? 'desactivar'
                : 'activar'}{' '}
              a{' '}
              <span className="font-semibold text-[#263B30]">
                {obtenerNombreCompleto(usuarioPendiente)}
              </span>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setUsuarioPendiente(null)}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarCambioEstado}
                className="rounded-lg bg-[#244A70] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B3857]"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALERTA PERSONALIZADA */}
      {alerta && (
        <AlertMessage
          type={alerta.type}
          title={alerta.title}
          message={alerta.message}
          onClose={() => setAlerta(null)}
        />
      )}
    </section>
  )
}

// COMPONENTE DE PAGINACIÓN
interface PaginacionProps {
  paginaActual: number
  totalPaginas: number
  totalRegistros: number
  porPagina: number
  onCambiarPagina: (pagina: number) => void
  color?: 'azul' | 'dorado'
}

function Paginacion({
  paginaActual,
  totalPaginas,
  totalRegistros,
  porPagina,
  onCambiarPagina,
  color = 'azul',
}: PaginacionProps) {
  const inicio =
    totalRegistros === 0
      ? 0
      : (paginaActual - 1) * porPagina + 1

  const fin = Math.min(
    paginaActual * porPagina,
    totalRegistros,
  )

  const colorTexto =
    color === 'dorado'
      ? 'text-[#684710]'
      : 'text-[#315F86]'

  const colorBoton =
    color === 'dorado'
      ? 'border-[#C69A32] text-[#62420A] hover:bg-[#FFF4D2]'
      : 'border-[#9AB5D0] text-[#244A70] hover:bg-[#EAF1F8]'

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">

      <p className="text-sm text-gray-600">
        Mostrando{' '}
        <span className={`font-semibold ${colorTexto}`}>
          {inicio}–{fin}
        </span>{' '}
        de{' '}
        <span className={`font-semibold ${colorTexto}`}>
          {totalRegistros}
        </span>{' '}
        registros
      </p>

      <div className="flex items-center gap-2">

        <button
          type="button"
          onClick={() => onCambiarPagina(paginaActual - 1)}
          disabled={paginaActual <= 1}
          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${colorBoton}`}
        >
          <ChevronLeft size={16} />
          Anterior
        </button>

        <span className="min-w-[100px] text-center text-sm font-semibold text-[#35413A]">
          Página {paginaActual} de {totalPaginas}
        </span>

        <button
          type="button"
          onClick={() => onCambiarPagina(paginaActual + 1)}
          disabled={paginaActual >= totalPaginas}
          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${colorBoton}`}
        >
          Siguiente
          <ChevronRight size={16} />
        </button>

      </div>
    </div>
  )
}

// COMPONENTE PARA MOSTRAR DATOS
interface DatoProps {
  label: string
  valor?: string | number
}

function Dato({ label, valor }: DatoProps) {
  return (
    <div className="rounded-lg border border-[#D8DED8] bg-[#F2F5F0] p-4">
      <p className="text-xs font-semibold text-gray-500">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-[#263B30]">
        {valor ?? 'No registrado'}
      </p>
    </div>
  )
}
