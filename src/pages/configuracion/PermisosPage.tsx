
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ShieldCheck,
  Save,
  UserRound,
  AlertTriangle,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../../context/AuthContext'
import { useNotificaciones } from '../../context/NotificacionesContext'

import type {
  ModuloSistema,
  PermisosUsuario,
  PermisoModulo,
} from '../../types/auth.types'

const modulos: { id: ModuloSistema; nombre: string }[] = [
  { id: 'dashboard', nombre: 'Panel principal' },
  { id: 'usuarios', nombre: 'Gestión de usuarios' },
  { id: 'accesos', nombre: 'Control de acceso' },
  { id: 'actividades', nombre: 'Actividades realizadas' },
  { id: 'libros', nombre: 'Catálogo bibliográfico' },
  { id: 'inventario', nombre: 'Inventario' },
  { id: 'donaciones', nombre: 'Donaciones' },
  { id: 'prestamos', nombre: 'Préstamos' },
  { id: 'devoluciones', nombre: 'Devoluciones y renovaciones' },
  { id: 'adeudos', nombre: 'Adeudos y alertas' },
  { id: 'reportes', nombre: 'Reportes e historial' },
  { id: 'solicitudes', nombre: 'Solicitud de material' },
]

const acciones: { id: keyof PermisoModulo; nombre: string }[] = [
  { id: 'visualizar', nombre: 'Visualizar' },
  { id: 'registrar', nombre: 'Registrar' },
  { id: 'editar', nombre: 'Editar' },
  { id: 'eliminar', nombre: 'Eliminar' },
]

interface ModalResultado {
  tipo: 'exito' | 'error'
  titulo: string
  mensaje: string
}

export default function PermisosPage() {
  const navigate = useNavigate()

  const {
    cuentas,
    actualizarPermisos,
    esAdmin,
  } = useAuth()

  const { mostrarNotificacion } = useNotificaciones()

  const cuentasPersonal = useMemo(
    () => cuentas.filter((cuenta) => cuenta.rol === 'PERSONAL'),
    [cuentas],
  )

  const [cuentaId, setCuentaId] = useState('')
  const [permisos, setPermisos] = useState<PermisosUsuario | null>(null)

  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false)

  const [modalResultado, setModalResultado] =
    useState<ModalResultado | null>(null)

  const cuentaSeleccionada = useMemo(
    () => cuentasPersonal.find((cuenta) => cuenta.id === cuentaId),
    [cuentasPersonal, cuentaId],
  )

  // SELECCIÓN INICIAL DE CUENTA
  useEffect(() => {
    if (!cuentasPersonal.length) {
      setCuentaId('')
      setPermisos(null)
      return
    }

    if (!cuentasPersonal.some((cuenta) => cuenta.id === cuentaId)) {
      setCuentaId(cuentasPersonal[0].id)
    }
  }, [cuentasPersonal, cuentaId])

  // CARGAR PERMISOS DE LA CUENTA SELECCIONADA
  useEffect(() => {
    if (!cuentaSeleccionada) {
      setPermisos(null)
      return
    }

    setPermisos(
      JSON.parse(
        JSON.stringify(cuentaSeleccionada.permisos),
      ) as PermisosUsuario,
    )

    setMostrarConfirmacion(false)
    setModalResultado(null)
  }, [cuentaSeleccionada])

  // MOSTRAR RESULTADO Y NOTIFICACIÓN CON SONIDO
  const mostrarResultado = (
    tipo: 'exito' | 'error',
    titulo: string,
    mensaje: string,
  ) => {
    setModalResultado({
      tipo,
      titulo,
      mensaje,
    })

    mostrarNotificacion({
      tipo: tipo === 'exito' ? 'success' : 'error',
      titulo,
      mensaje,
    })
  }

  // MODIFICAR PERMISOS
  const cambiarPermiso = (
    modulo: ModuloSistema,
    accion: keyof PermisoModulo,
    valor: boolean,
  ) => {
    setPermisos((actuales) => {
      if (!actuales) return actuales

      const actualizado = {
        ...actuales[modulo],
        [accion]: valor,
      }

      if (accion === 'visualizar' && !valor) {
        actualizado.registrar = false
        actualizado.editar = false
        actualizado.eliminar = false
      }

      return {
        ...actuales,
        [modulo]: actualizado,
      }
    })

    setModalResultado(null)
  }

  // ABRIR CONFIRMACIÓN
  const guardar = () => {
    if (!esAdmin || !cuentaSeleccionada || !permisos) {
      mostrarResultado(
        'error',
        'No se pueden guardar los permisos',
        'No tienes autorización para realizar esta operación o no hay una cuenta seleccionada.',
      )
      return
    }

    setMostrarConfirmacion(true)
  }

  // CONFIRMAR Y GUARDAR
  const confirmarGuardado = () => {
    if (!esAdmin || !cuentaSeleccionada || !permisos) {
      setMostrarConfirmacion(false)

      mostrarResultado(
        'error',
        'Operación no autorizada',
        'No se pudieron guardar los permisos. Verifica tu sesión y vuelve a intentarlo.',
      )
      return
    }

    try {
      actualizarPermisos(cuentaSeleccionada.id, permisos)

      setMostrarConfirmacion(false)

      mostrarResultado(
        'exito',
        'Permisos guardados correctamente',
        `Los permisos de ${cuentaSeleccionada.nombre} se actualizaron correctamente.`,
      )
    } catch (error) {
      console.error('Error al guardar permisos:', error)

      setMostrarConfirmacion(false)

      mostrarResultado(
        'error',
        'Error al guardar los permisos',
        'Ocurrió un problema al actualizar los permisos. Inténtalo nuevamente.',
      )
    }
  }

  if (!esAdmin) return null

  return (
    <div className="space-y-6">

      {/* ENCABEZADO */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/configuracion')}
          className="mb-5 inline-flex items-center justify-center gap-3 rounded-xl border-2 border-[#244A70] bg-[#244A70] px-6 py-3.5 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#1B3857] hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-[#78A9DF]/50"
        >
          <ArrowLeft size={25} strokeWidth={3} className="shrink-0" />
          Regresar a configuración
        </button>

        <h2 className="text-2xl font-bold text-[#244A35]">
          Roles y permisos
        </h2>

        <p className="mt-1 text-sm text-gray-600">
          Define exactamente qué puede hacer cada cuenta del personal.
        </p>
      </div>

      {/* SELECCIONAR CUENTA */}
      <section className="rounded-2xl border border-[#D5E3D3] bg-white p-5 shadow-sm">
        <label className="mb-3 flex items-center gap-2 text-sm font-bold text-[#244A35]">
          <UserRound size={19} />
          Seleccionar cuenta
        </label>

        <select
          value={cuentaId}
          onChange={(event) => {
            setCuentaId(event.target.value)
            setMostrarConfirmacion(false)
            setModalResultado(null)
          }}
          className="w-full rounded-xl border border-gray-300 bg-[#FAFCF9] px-4 py-3 outline-none focus:border-[#4D9B59] focus:ring-2 focus:ring-[#4D9B59]/20 md:max-w-lg"
        >
          {cuentasPersonal.length === 0 && (
            <option value="">No hay cuentas de personal</option>
          )}

          {cuentasPersonal.map((cuenta) => (
            <option key={cuenta.id} value={cuenta.id}>
              {cuenta.nombre} ({cuenta.username})
            </option>
          ))}
        </select>
      </section>

      {/* TABLA DE PERMISOS */}
      {cuentaSeleccionada && permisos && (
        <section className="overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8DED8] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#E3EEE5] p-2 text-[#285B43]">
                <ShieldCheck size={22} />
              </div>

              <div>
                <h3 className="font-bold text-[#244A35]">
                  Permisos de {cuentaSeleccionada.nombre}
                </h3>

                <p className="text-xs text-gray-500">
                  Usuario: {cuentaSeleccionada.username}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={guardar}
              className="flex items-center gap-2 rounded-xl bg-[#244A70] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B3857]"
            >
              <Save size={17} />
              Guardar permisos
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-[#35413A] text-white">
                <tr>
                  <th className="px-5 py-4">Módulo</th>

                  {acciones.map((accion) => (
                    <th
                      key={accion.id}
                      className="px-4 py-4 text-center"
                    >
                      {accion.nombre}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#D8DED8]">
                {modulos.map((modulo) => (
                  <tr
                    key={modulo.id}
                    className="transition hover:bg-[#F4F6F3]"
                  >
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {modulo.nombre}
                    </td>

                    {acciones.map((accion) => (
                      <td
                        key={accion.id}
                        className="px-4 py-4 text-center"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(
                            permisos[modulo.id]?.[accion.id],
                          )}
                          disabled={
                            accion.id !== 'visualizar' &&
                            !permisos[modulo.id]?.visualizar
                          }
                          onChange={(event) =>
                            cambiarPermiso(
                              modulo.id,
                              accion.id,
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 cursor-pointer accent-[#285B43] disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`${accion.nombre} en ${modulo.nombre}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#D8DED8] bg-[#F4F6F3] p-4 text-sm text-gray-600">
            Si desactivas Visualizar, también se desactivan Registrar,
            Editar y Eliminar.
          </div>
        </section>
      )}

      {/* SIN CUENTAS */}
      {!cuentasPersonal.length && (
        <div className="rounded-xl border border-[#E8BD55] bg-[#FFF8E6] p-5 text-sm text-[#62420A]">
          Primero debes crear una cuenta con el rol Personal en
          <strong> Cuentas del sistema</strong>.
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN */}
      {mostrarConfirmacion && cuentaSeleccionada && permisos && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#10251B]/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMostrarConfirmacion(false)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloConfirmacionPermisos"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E1E8E0] bg-[#F2F5F0] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8BD55]/25 text-[#8A6416]">
                  <AlertTriangle size={23} />
                </div>

                <div>
                  <h3
                    id="tituloConfirmacionPermisos"
                    className="font-bold text-[#244A35]"
                  >
                    Confirmar cambios
                  </h3>

                  <p className="text-xs text-gray-500">
                    Revisa la cuenta antes de continuar.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMostrarConfirmacion(false)}
                aria-label="Cerrar modal"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-3 rounded-xl border border-[#D8DED8] bg-[#F8FAF7] p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E3EEE5] text-[#285B43]">
                  <UserRound size={23} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Cuenta de personal
                  </p>

                  <p className="mt-1 font-bold text-[#244A35]">
                    {cuentaSeleccionada.nombre}
                  </p>

                  <p className="mt-0.5 text-sm text-gray-500">
                    Usuario: {cuentaSeleccionada.username}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-gray-600">
                ¿Deseas guardar los permisos configurados para esta cuenta?
                Los cambios se aplicarán a sus accesos y acciones dentro del sistema.
              </p>

              <div className="mt-4 rounded-xl border border-[#E8BD55]/60 bg-[#FFF8E6] p-3">
                <p className="text-xs leading-relaxed text-[#765A22]">
                  Verifica que cada módulo tenga únicamente los permisos
                  que deseas otorgar a esta cuenta.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#E1E8E0] bg-[#F8FAF7] px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setMostrarConfirmacion(false)}
                className="rounded-xl border border-[#D0D8D0] bg-white px-5 py-2.5 text-sm font-semibold text-[#526356] transition hover:bg-[#EEF1EB]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarGuardado}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#244A70] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B3857] focus:outline-none focus:ring-2 focus:ring-[#7398BD] focus:ring-offset-2"
              >
                <Save size={17} />
                Confirmar y guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE RESULTADO */}
      {modalResultado && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="tituloResultadoPermisos"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-2xl"
          >
            <div
              className={`h-2 ${
                modalResultado.tipo === 'exito'
                  ? 'bg-[#5DA967]'
                  : 'bg-[#D65B55]'
              }`}
            />

            <div className="p-6 text-center">
              <div
                className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
                  modalResultado.tipo === 'exito'
                    ? 'bg-[#E3EEE5] text-[#285B43]'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {modalResultado.tipo === 'exito' ? (
                  <CheckCircle2 size={35} />
                ) : (
                  <AlertCircle size={35} />
                )}
              </div>

              <h3
                id="tituloResultadoPermisos"
                className="text-xl font-bold text-[#244A35]"
              >
                {modalResultado.titulo}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                {modalResultado.mensaje}
              </p>

              <button
                type="button"
                autoFocus
                onClick={() => setModalResultado(null)}
                className="mt-6 w-full rounded-xl bg-[#244A70] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B3857] focus:outline-none focus:ring-4 focus:ring-[#78A9DF]/40"
              >
                Entendido
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
