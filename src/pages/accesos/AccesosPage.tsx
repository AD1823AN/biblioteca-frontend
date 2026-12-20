
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  CheckCircle2,
  AlertCircle,
  X,
  AlertTriangle,
  ArrowRightLeft,
} from 'lucide-react'

import { accesosMock } from '../../services/mocks/accesos.mock'
import type {
  Acceso,
  TipoMovimiento,
} from '../../types/accesos.types'
import type { Usuario } from '../../types/usuarios.types'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

import AccesosTable from './components/AccesosTable'
import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import {
  EVENTO_USUARIOS_ACTUALIZADOS,
  leerUsuarios,
} from '../../utils/usuariosStorage'

const CLAVE_ACCESOS = 'biblioteca_accesos'
const REGISTROS_POR_PAGINA = 10

type TipoNotificacion = 'exito' | 'error'

interface Notificacion {
  tipo: TipoNotificacion
  mensaje: string
}

interface AlertaAcceso {
  type: AlertType
  title: string
  message: string
}

interface MovimientoPendiente {
  usuario: Usuario
  metodo: 'RFID' | 'Manual'
  movimiento: TipoMovimiento
}

function leerAccesos(): Acceso[] {
  try {
    const guardados = localStorage.getItem(CLAVE_ACCESOS)
    if (!guardados) return accesosMock
    return JSON.parse(guardados) as Acceso[]
  } catch (error) {
    console.error('Error al leer los accesos:', error)
    return accesosMock
  }
}

function obtenerNombreCompleto(usuario: Usuario): string {
  return [
    usuario.nombre,
    usuario.apellido1,
    usuario.apellido2,
  ].filter(Boolean).join(' ')
}

function obtenerFechaHora() {
  const ahora = new Date()

  return {
    fecha: ahora.toLocaleDateString('es-MX'),
    hora: ahora.toLocaleTimeString('es-MX'),
    fechaHora: ahora.toISOString(),
  }
}

function obtenerFechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function obtenerFechaMovimiento(acceso: Acceso): string {
  if (acceso.fechaHora) {
    const fecha = new Date(acceso.fechaHora)

    if (!Number.isNaN(fecha.getTime())) {
      return obtenerFechaLocal(fecha)
    }
  }

  // Validar que exista una fecha antes de dividirla.
  if (!acceso.fecha) return ''

  const partes = acceso.fecha.split('/')

  if (partes.length === 3) {
    const [dia, mes, anio] = partes

    if (dia && mes && anio) {
      return `${anio.padStart(4, '20')}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
    }
  }

  return ''
}

function obtenerUltimoMovimiento(
  accesos: Acceso[],
  usuarioId: number,
): Acceso | undefined {
  return accesos.find(
    (acceso) => acceso.usuarioId === usuarioId,
  )
}

export default function AccesosPage() {
  const {
    mostrarNotificacion: registrarNotificacion,
  } = useNotificaciones()

  const { tienePermiso } = useAuth()
  const puedeRegistrar = tienePermiso('accesos', 'registrar')

  const [usuarios, setUsuarios] = useState<Usuario[]>(() =>
    leerUsuarios(),
  )

  const [accesos, setAccesos] = useState<Acceso[]>(() =>
    leerAccesos(),
  )

  const [codigoRfid, setCodigoRfid] = useState('')
  const [busquedaManual, setBusquedaManual] = useState('')
  const [busquedaHistorial, setBusquedaHistorial] = useState('')

  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const [notificacion, setNotificacion] =
    useState<Notificacion | null>(null)

  const [tiempoNotificacion, setTiempoNotificacion] = useState(0)

  const [alertaAcceso, setAlertaAcceso] =
    useState<AlertaAcceso | null>(null)

  // MODAL DE CONFIRMACIÓN INTEGRADO
  const [movimientoPendiente, setMovimientoPendiente] =
    useState<MovimientoPendiente | null>(null)

  useEffect(() => {
    if (!notificacion) return

    const temporizador = window.setTimeout(() => {
      setNotificacion(null)
    }, 3500)

    return () => window.clearTimeout(temporizador)
  }, [notificacion, tiempoNotificacion])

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

  function mostrarAlertaError(mensaje: string) {
    setNotificacion(null)

    setAlertaAcceso({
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

  function validarPermisoRegistro(): boolean {
    if (!tienePermiso('accesos', 'registrar')) {
      mostrarAlertaError(
        'No tienes autorización para registrar accesos. Solicita este permiso al administrador.',
      )
      return false
    }

    return true
  }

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

  useEffect(() => {
    localStorage.setItem(
      CLAVE_ACCESOS,
      JSON.stringify(accesos),
    )
  }, [accesos])

  const usuariosDentro = useMemo(() => {
    return usuarios.filter((usuario) => {
      const ultimoMovimiento = obtenerUltimoMovimiento(
        accesos,
        usuario.id,
      )

      return ultimoMovimiento?.movimiento === 'Entrada'
    })
  }, [usuarios, accesos])

  const usuariosManuales = useMemo(() => {
    const texto = busquedaManual.trim().toLowerCase()

    if (!texto) return []

    return usuarios.filter((usuario) => {
      if (usuario.estado !== 'Activo') return false
      if (usuario.codigoRfid?.trim()) return false

      const nombre = obtenerNombreCompleto(usuario).toLowerCase()
      const matricula = usuario.matricula.toLowerCase()

      return (
        nombre.includes(texto) ||
        matricula.includes(texto)
      )
    }).slice(0, 8)
  }, [usuarios, busquedaManual])

  const historialFiltrado = useMemo(() => {
    const texto = busquedaHistorial.trim().toLowerCase()

    return accesos.filter((acceso) => {
      const coincideTexto =
        !texto ||
        acceso.nombreCompleto.toLowerCase().includes(texto) ||
        acceso.matricula.toLowerCase().includes(texto) ||
        acceso.movimiento.toLowerCase().includes(texto)

      const fechaMovimiento = obtenerFechaMovimiento(acceso)

      return (
        coincideTexto &&
        (!fechaInicio || fechaMovimiento >= fechaInicio) &&
        (!fechaFin || fechaMovimiento <= fechaFin)
      )
    })
  }, [accesos, busquedaHistorial, fechaInicio, fechaFin])

  const totalPaginas = Math.max(
    1,
    Math.ceil(historialFiltrado.length / REGISTROS_POR_PAGINA),
  )

  const accesosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * REGISTROS_POR_PAGINA

    return historialFiltrado.slice(
      inicio,
      inicio + REGISTROS_POR_PAGINA,
    )
  }, [historialFiltrado, paginaActual])

  useEffect(() => {
    if (paginaActual > totalPaginas) {
      setPaginaActual(totalPaginas)
    }
  }, [paginaActual, totalPaginas])

  function filtrarHoy() {
    const hoy = obtenerFechaLocal(new Date())
    setFechaInicio(hoy)
    setFechaFin(hoy)
    setPaginaActual(1)
  }

  function filtrarEstaSemana() {
    const hoy = new Date()
    const inicioSemana = new Date(hoy)

    const diaSemana = hoy.getDay()
    const diferencia = diaSemana === 0 ? 6 : diaSemana - 1

    inicioSemana.setDate(hoy.getDate() - diferencia)

    setFechaInicio(obtenerFechaLocal(inicioSemana))
    setFechaFin(obtenerFechaLocal(hoy))
    setPaginaActual(1)
  }

  function filtrarEsteMes() {
    const hoy = new Date()

    const inicioMes = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      1,
    )

    setFechaInicio(obtenerFechaLocal(inicioMes))
    setFechaFin(obtenerFechaLocal(hoy))
    setPaginaActual(1)
  }

  function limpiarFiltros() {
    setFechaInicio('')
    setFechaFin('')
    setBusquedaHistorial('')
    setPaginaActual(1)
  }

  // SOLICITAR REGISTRO: PRIMERO ABRE EL MODAL
  function solicitarMovimiento(
    usuario: Usuario,
    metodo: 'RFID' | 'Manual',
  ) {
    if (!validarPermisoRegistro()) return

    if (usuario.estado !== 'Activo') {
      mostrarAlertaError('El usuario está inactivo.')
      return
    }

    const ultimoMovimiento = obtenerUltimoMovimiento(
      accesos,
      usuario.id,
    )

    const movimiento: TipoMovimiento =
      ultimoMovimiento?.movimiento === 'Entrada'
        ? 'Salida'
        : 'Entrada'

    setMovimientoPendiente({
      usuario,
      metodo,
      movimiento,
    })
  }

  // CONFIRMAR Y GUARDAR EL MOVIMIENTO
  function confirmarMovimiento() {
    if (!movimientoPendiente) return

    if (!validarPermisoRegistro()) {
      setMovimientoPendiente(null)
      return
    }

    const { usuario, metodo, movimiento } = movimientoPendiente

    if (usuario.estado !== 'Activo') {
      setMovimientoPendiente(null)
      mostrarAlertaError('El usuario está inactivo.')
      return
    }

    const datosFecha = obtenerFechaHora()

    const nuevoAcceso: Acceso = {
      id: crypto.randomUUID(),
      usuarioId: usuario.id,
      matricula: usuario.matricula,
      nombreCompleto: obtenerNombreCompleto(usuario),
      tipoUsuario: usuario.tipoUsuario,
      codigoRfid: usuario.codigoRfid || undefined,
      movimiento,
      metodo,
      fecha: datosFecha.fecha,
      hora: datosFecha.hora,
      fechaHora: datosFecha.fechaHora,
    }

    setAccesos((actuales) => [
      nuevoAcceso,
      ...actuales,
    ])

    setMovimientoPendiente(null)

    if (metodo === 'RFID') {
      setCodigoRfid('')
    }

    mostrarNotificacion(
      'exito',
      `${nuevoAcceso.nombreCompleto}: ${movimiento} registrada correctamente.`,
    )
  }

  function manejarLecturaRfid(
    evento: FormEvent<HTMLFormElement>,
  ) {
    evento.preventDefault()

    if (!validarPermisoRegistro()) return

    const codigo = codigoRfid.trim().toLowerCase()

    if (!codigo) {
      mostrarAlertaError('Ingresa un código RFID.')
      return
    }

    const usuario = usuarios.find(
      (item) =>
        item.codigoRfid?.trim().toLowerCase() === codigo,
    )

    if (!usuario) {
      mostrarAlertaError(
        'No se encontró un usuario con ese RFID.',
      )
      return
    }

    if (usuario.estado !== 'Activo') {
      mostrarAlertaError('El usuario está inactivo.')
      return
    }

    solicitarMovimiento(usuario, 'RFID')
  }

  return (
    <div className="space-y-8">

      {/* NOTIFICACIÓN FLOTANTE */}
      {notificacion && (
        <div
          key={tiempoNotificacion}
          role="alert"
          className={`fixed right-5 top-5 z-[80] w-[calc(100%-2.5rem)] max-w-sm overflow-hidden rounded-2xl border bg-white shadow-2xl animate-[entradaNotificacion_0.35s_ease-out] ${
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
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <AlertCircle className="h-6 w-6" />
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

      {/* MODAL DE ALERTA DE ERROR */}
      {alertaAcceso && (
        <AlertMessage
          type={alertaAcceso.type}
          title={alertaAcceso.title}
          message={alertaAcceso.message}
          onClose={() => setAlertaAcceso(null)}
        />
      )}

      {/* MODAL DE CONFIRMACIÓN INTEGRADO */}
      {movimientoPendiente && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#10251B]/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) {
              setMovimientoPendiente(null)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloConfirmacionAcceso"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-2xl animate-[entradaNotificacion_0.2s_ease-out]"
          >
            <div className="flex items-center justify-between border-b border-[#E1E8E0] bg-[#F2F5F0] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8BD55]/25 text-[#8A6416]">
                  <AlertTriangle size={23} />
                </div>

                <div>
                  <h3
                    id="tituloConfirmacionAcceso"
                    className="font-bold text-[#244A35]"
                  >
                    Confirmar movimiento
                  </h3>
                  <p className="text-xs text-gray-500">
                    Verifica los datos antes de continuar.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMovimientoPendiente(null)}
                aria-label="Cerrar modal"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5">
              <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#D8DED8] bg-[#F8FAF7] p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#78A9DF]/20 text-[#244A70]">
                  <ArrowRightLeft size={23} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Usuario
                  </p>
                  <p className="mt-1 font-bold text-[#244A35]">
                    {obtenerNombreCompleto(
                      movimientoPendiente.usuario,
                    )}
                  </p>
                  <p className="mt-0.5 text-sm text-gray-500">
                    Matrícula: {movimientoPendiente.usuario.matricula}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg bg-[#F4F6F3] px-4 py-3">
                  <span className="text-sm text-gray-600">
                    Movimiento
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      movimientoPendiente.movimiento === 'Entrada'
                        ? 'bg-[#75BD7D]/25 text-[#286B40]'
                        : 'bg-[#E58D79]/20 text-[#963D38]'
                    }`}
                  >
                    {movimientoPendiente.movimiento}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-[#F4F6F3] px-4 py-3">
                  <span className="text-sm text-gray-600">
                    Método de registro
                  </span>
                  <span className="text-sm font-bold text-[#355440]">
                    {movimientoPendiente.metodo}
                  </span>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-gray-600">
                ¿Deseas confirmar el registro de esta{' '}
                {movimientoPendiente.movimiento.toLowerCase()}?
                Esta acción agregará el movimiento al historial de accesos.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#E1E8E0] bg-[#F8FAF7] px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setMovimientoPendiente(null)}
                className="rounded-xl border border-[#D0D8D0] bg-white px-5 py-2.5 text-sm font-semibold text-[#526356] transition hover:bg-[#EEF1EB]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarMovimiento}
                className="rounded-xl bg-[#244A70] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B3857] focus:outline-none focus:ring-2 focus:ring-[#7398BD] focus:ring-offset-2"
              >
                Confirmar registro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PERSONAS DENTRO */}
      <section className="rounded-2xl border border-[#4D9B59] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#244A35]">
              Personas dentro de la biblioteca
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Usuarios cuya última actividad de acceso fue una entrada.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#75BD7D] px-4 py-2 text-sm font-bold text-[#173F25]">
            {usuariosDentro.length} dentro
          </span>
        </div>

        {usuariosDentro.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#4D9B59] bg-[#75BD7D]/10 p-6 text-center text-sm text-[#526B58]">
            Actualmente no hay usuarios registrados dentro de la biblioteca.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#D8DED8]">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#35413A] text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nombre</th>
                  <th className="px-4 py-3 font-semibold">Matrícula</th>
                  <th className="px-4 py-3 font-semibold">Tipo</th>
                  <th className="px-4 py-3 font-semibold">Entrada</th>
                  <th className="px-4 py-3 font-semibold">Método</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E0E6DF]">
                {usuariosDentro.map((usuario, index) => {
                  const ultimoMovimiento =
                    obtenerUltimoMovimiento(accesos, usuario.id)

                  return (
                    <tr
                      key={usuario.id}
                      className={
                        index % 2 === 0
                          ? 'bg-white'
                          : 'bg-[#F4F6F3]'
                      }
                    >
                      <td className="px-4 py-3 font-semibold text-[#355440]">
                        {obtenerNombreCompleto(usuario)}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {usuario.matricula}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {usuario.tipoUsuario}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {ultimoMovimiento?.hora ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {ultimoMovimiento?.metodo ?? 'RFID'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* AVISO DE CONSULTA */}
      {!puedeRegistrar && (
        <div className="rounded-xl border border-[#C69A32] bg-[#E8BD55]/15 p-4">
          <p className="font-semibold text-[#62420A]">
            Acceso de consulta
          </p>
          <p className="mt-1 text-sm text-[#765A22]">
            Tu cuenta puede consultar los movimientos de acceso,
            pero no tiene autorización para registrar entradas o salidas.
            Solicita este permiso al administrador.
          </p>
        </div>
      )}

      {/* REGISTRO RFID */}
      {puedeRegistrar && (
        <section className="rounded-2xl border border-[#548CC7] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-[#173D69]">
            Registro por RFID
          </h2>

          <p className="mb-4 mt-1 text-sm text-gray-500">
            Ingresa un código RFID para simular la lectura de una tarjeta.
          </p>

          <form
            onSubmit={manejarLecturaRfid}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={codigoRfid}
              onChange={(evento) => setCodigoRfid(evento.target.value)}
              placeholder="Ej. RFID-0001"
              className="flex-1 rounded-xl border border-[#C8D8E7] px-4 py-3 text-sm outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
            />

            <button
              type="submit"
              className="rounded-xl bg-[#244A70] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B3857] focus:outline-none focus:ring-2 focus:ring-[#7398BD] focus:ring-offset-2"
            >
              Registrar lectura
            </button>
          </form>
        </section>
      )}

      {/* REGISTRO MANUAL */}
      {puedeRegistrar && (
        <section className="rounded-2xl border border-[#C76B65] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-[#682D23]">
            Registro manual
          </h2>

          <p className="mb-4 mt-1 text-sm text-gray-500">
            Busca a usuarios activos que no tienen una tarjeta RFID asignada.
          </p>

          <input
            type="search"
            value={busquedaManual}
            onChange={(evento) => setBusquedaManual(evento.target.value)}
            placeholder="Buscar por nombre o matrícula..."
            className="mb-4 w-full rounded-xl border border-[#D8DED8] px-4 py-3 text-sm outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
          />

          {busquedaManual.trim() && (
            <div className="space-y-3">
              {usuariosManuales.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#C76B65] bg-[#E58D79]/10 p-4 text-sm text-gray-600">
                  No se encontraron usuarios sin RFID.
                </p>
              ) : (
                usuariosManuales.map((usuario) => {
                  const ultimoMovimiento =
                    obtenerUltimoMovimiento(accesos, usuario.id)

                  const estaDentro =
                    ultimoMovimiento?.movimiento === 'Entrada'

                  return (
                    <div
                      key={usuario.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#D8DED8] bg-[#F8FAF7] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold text-[#355440]">
                          {obtenerNombreCompleto(usuario)}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {usuario.matricula} · {usuario.tipoUsuario}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          solicitarMovimiento(usuario, 'Manual')
                        }
                        className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${
                          estaDentro
                            ? 'bg-[#B95049] hover:bg-[#963D38]'
                            : 'bg-[#398653] hover:bg-[#286B40]'
                        }`}
                      >
                        {estaDentro
                          ? 'Registrar salida'
                          : 'Registrar entrada'}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </section>
      )}

      {/* HISTORIAL */}
      <section className="space-y-5 rounded-2xl border border-[#D8DED8] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#244A35]">
              Historial de entradas y salidas
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Consulta los movimientos registrados por usuario y periodo.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#75BD7D] px-3 py-1.5 text-sm font-bold text-[#173F25]">
            {historialFiltrado.length} resultados
          </span>
        </div>

        <div className="rounded-xl border border-[#D8DED8] bg-[#F4F6F3] p-4">
          <h3 className="text-sm font-bold text-[#355440]">
            Filtrar historial
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Selecciona un periodo o establece tus propias fechas.
          </p>

          <div className="mb-4 mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={filtrarHoy}
              className="rounded-lg border border-[#4D9B59] bg-[#75BD7D] px-4 py-2 text-sm font-semibold text-[#173F25] transition hover:bg-[#65AD6D]"
            >
              Hoy
            </button>

            <button
              type="button"
              onClick={filtrarEstaSemana}
              className="rounded-lg border border-[#548CC7] bg-[#78A9DF] px-4 py-2 text-sm font-semibold text-[#173D69] transition hover:bg-[#6899D0]"
            >
              Esta semana
            </button>

            <button
              type="button"
              onClick={filtrarEsteMes}
              className="rounded-lg border border-[#C69A32] bg-[#E8BD55] px-4 py-2 text-sm font-semibold text-[#62420A] transition hover:bg-[#DBAE47]"
            >
              Este mes
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fechaInicioAccesos"
                className="mb-2 block text-sm font-semibold text-[#355440]"
              >
                Fecha inicial
              </label>
              <input
                id="fechaInicioAccesos"
                type="date"
                value={fechaInicio}
                max={fechaFin || undefined}
                onChange={(evento) => {
                  setFechaInicio(evento.target.value)
                  setPaginaActual(1)
                }}
                className="w-full rounded-lg border border-[#D8DED8] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
              />
            </div>

            <div>
              <label
                htmlFor="fechaFinAccesos"
                className="mb-2 block text-sm font-semibold text-[#355440]"
              >
                Fecha final
              </label>
              <input
                id="fechaFinAccesos"
                type="date"
                value={fechaFin}
                min={fechaInicio || undefined}
                onChange={(evento) => {
                  setFechaFin(evento.target.value)
                  setPaginaActual(1)
                }}
                className="w-full rounded-lg border border-[#D8DED8] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="buscarHistorialAccesos"
              className="mb-2 block text-sm font-semibold text-[#355440]"
            >
              Buscar movimiento
            </label>
            <input
              id="buscarHistorialAccesos"
              type="search"
              value={busquedaHistorial}
              onChange={(evento) => {
                setBusquedaHistorial(evento.target.value)
                setPaginaActual(1)
              }}
              placeholder="Buscar por nombre, matrícula o entrada/salida..."
              className="w-full rounded-lg border border-[#D8DED8] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={limpiarFiltros}
              className="rounded-lg border border-[#548CC7] bg-white px-4 py-2 text-sm font-semibold text-[#244A70] transition hover:bg-[#78A9DF]/15"
            >
              Limpiar filtros
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#D8DED8]">
          {historialFiltrado.length === 0 ? (
            <div className="bg-[#F8FAF7] px-5 py-12 text-center">
              <p className="font-semibold text-[#355440]">
                No se encontraron movimientos
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Prueba con otras fechas o modifica los criterios de búsqueda.
              </p>
            </div>
          ) : (
            <AccesosTable accesos={accesosPaginados} />
          )}
        </div>

        {historialFiltrado.length > 0 && (
          <div className="flex flex-col gap-4 border-t border-[#D8DED8] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Mostrando{' '}
              <span className="font-semibold text-[#355440]">
                {(paginaActual - 1) * REGISTROS_POR_PAGINA + 1}
                {' - '}
                {Math.min(
                  paginaActual * REGISTROS_POR_PAGINA,
                  historialFiltrado.length,
                )}
              </span>
              {' de '}
              <span className="font-semibold text-[#355440]">
                {historialFiltrado.length}
              </span>
              {' movimientos'}
            </p>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual((pagina) => pagina - 1)}
                className="rounded-lg border border-[#D8DED8] bg-white px-4 py-2 text-sm font-semibold text-[#355440] transition hover:bg-[#F2F5F0] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Anterior
              </button>

              <span className="whitespace-nowrap text-sm font-semibold text-[#355440]">
                Página {paginaActual} de {totalPaginas}
              </span>

              <button
                type="button"
                disabled={paginaActual >= totalPaginas}
                onClick={() => setPaginaActual((pagina) => pagina + 1)}
                className="rounded-lg border border-[#244A70] bg-[#244A70] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1B3857] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
