
import { useState, type FormEvent } from 'react'
import {
  UserPlus,
  Users,
  Power,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  X,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../../context/AuthContext'
import { useNotificaciones } from '../../context/NotificacionesContext'
import type { RolUsuario } from '../../types/auth.types'

interface ModalResultado {
  tipo: 'exito' | 'error'
  titulo: string
  mensaje: string
}

interface CuentaPendiente {
  id: string
  nombre: string
  activar: boolean
}

export default function CuentasPage() {
  const navigate = useNavigate()

  const {
    cuentas,
    crearCuenta,
    cambiarEstadoCuenta,
    restablecerPassword,
    esAdmin,
  } = useAuth()

  const { mostrarNotificacion } = useNotificaciones()

  const [nombre, setNombre] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [rol, setRol] = useState<RolUsuario>('PERSONAL')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  const [cuentaPassword, setCuentaPassword] = useState<string | null>(null)
  const [nuevaPassword, setNuevaPassword] = useState('')
  const [mostrarNuevaPassword, setMostrarNuevaPassword] = useState(false)

  const [cuentaPendiente, setCuentaPendiente] =
    useState<CuentaPendiente | null>(null)

  const [modalResultado, setModalResultado] =
    useState<ModalResultado | null>(null)

  const limpiarFormulario = () => {
    setNombre('')
    setUsername('')
    setPassword('')
    setRol('PERSONAL')
  }

  // Muestra el modal y registra la notificación con sonido.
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

  // REGISTRAR CUENTA
  const registrarCuenta = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const resultado = crearCuenta({
      nombre: nombre.trim(),
      username: username.trim(),
      password,
      rol,
      activo: true,
    })

    if (resultado.correcto) {
      limpiarFormulario()
      setMostrarFormulario(false)

      mostrarResultado(
        'exito',
        'Cuenta creada correctamente',
        resultado.mensaje,
      )

      return
    }

    mostrarResultado(
      'error',
      'No se pudo crear la cuenta',
      resultado.mensaje,
    )
  }

  // SOLICITAR CONFIRMACIÓN PARA ACTIVAR O DESACTIVAR
  const solicitarCambioEstado = (
    id: string,
    nombreCuenta: string,
    activar: boolean,
  ) => {
    setCuentaPendiente({
      id,
      nombre: nombreCuenta,
      activar,
    })
  }

  // CONFIRMAR ACTIVACIÓN O DESACTIVACIÓN
  const confirmarCambioEstado = () => {
    if (!cuentaPendiente) return

    const resultado = cambiarEstadoCuenta(cuentaPendiente.id)

    setCuentaPendiente(null)

    if (resultado.correcto) {
      mostrarResultado(
        'exito',
        cuentaPendiente.activar
          ? 'Cuenta activada'
          : 'Cuenta desactivada',
        resultado.mensaje,
      )

      return
    }

    mostrarResultado(
      'error',
      'No se pudo cambiar el estado',
      resultado.mensaje,
    )
  }

  // RESTABLECER CONTRASEÑA
  const guardarNuevaPassword = () => {
    if (!cuentaPassword) return

    const resultado = restablecerPassword(
      cuentaPassword,
      nuevaPassword,
    )

    if (resultado.correcto) {
      setCuentaPassword(null)
      setNuevaPassword('')
      setMostrarNuevaPassword(false)

      mostrarResultado(
        'exito',
        'Contraseña restablecida',
        resultado.mensaje,
      )

      return
    }

    mostrarResultado(
      'error',
      'No se pudo restablecer la contraseña',
      resultado.mensaje,
    )
  }

  if (!esAdmin) return null

  return (
    <div className="space-y-6">

      {/* ENCABEZADO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/configuracion')}
            className="mb-5 inline-flex items-center justify-center gap-3 rounded-xl border-2 border-[#244A70] bg-[#244A70] px-6 py-3.5 text-base font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1B3857] hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-[#78A9DF]/50"
          >
            <ArrowLeft size={25} strokeWidth={3} className="shrink-0" />
            Regresar a configuración
          </button>

          <h2 className="text-2xl font-bold text-[#244A35]">
            Cuentas del sistema
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Administra las cuentas que pueden ingresar a la biblioteca.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMostrarFormulario((actual) => !actual)
          }}
          className="flex items-center gap-2 rounded-xl bg-[#244A70] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B3857]"
        >
          <UserPlus size={18} />
          Nueva cuenta
        </button>
      </div>

      {/* FORMULARIO DE REGISTRO */}
      {mostrarFormulario && (
        <section className="rounded-2xl border border-[#D5E3D3] bg-white p-6 shadow-sm">
          <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-[#244A35]">
            <UserPlus size={21} />
            Registrar nueva cuenta
          </h3>

          <form onSubmit={registrarCuenta} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Nombre de la persona
                </label>

                <input
                  type="text"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  placeholder="Nombre completo"
                  className="w-full rounded-xl border border-gray-300 bg-[#FAFCF9] px-4 py-3 outline-none focus:border-[#4D9B59] focus:ring-2 focus:ring-[#4D9B59]/20"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Nombre de usuario
                </label>

                <input
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Ej. biblioteca01"
                  autoComplete="off"
                  className="w-full rounded-xl border border-gray-300 bg-[#FAFCF9] px-4 py-3 outline-none focus:border-[#4D9B59] focus:ring-2 focus:ring-[#4D9B59]/20"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Contraseña
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-gray-300 bg-[#FAFCF9] px-4 py-3 outline-none focus:border-[#4D9B59] focus:ring-2 focus:ring-[#4D9B59]/20"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Tipo de cuenta
                </label>

                <select
                  value={rol}
                  onChange={(event) =>
                    setRol(event.target.value as RolUsuario)
                  }
                  className="w-full rounded-xl border border-gray-300 bg-[#FAFCF9] px-4 py-3 outline-none focus:border-[#4D9B59] focus:ring-2 focus:ring-[#4D9B59]/20"
                >
                  <option value="PERSONAL">Personal</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>

            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  limpiarFormulario()
                  setMostrarFormulario(false)
                }}
                className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="rounded-xl bg-[#244A70] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B3857]"
              >
                Guardar cuenta
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TABLA DE CUENTAS */}
      <section className="overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#D8DED8] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#E3EEE5] p-2 text-[#285B43]">
              <Users size={21} />
            </div>

            <div>
              <h3 className="font-bold text-[#244A35]">
                Cuentas registradas
              </h3>

              <p className="text-xs text-gray-500">
                Total: {cuentas.length} cuentas
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-[#35413A] text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">Nombre</th>
                <th className="px-5 py-4 font-semibold">Usuario</th>
                <th className="px-5 py-4 font-semibold">Rol</th>
                <th className="px-5 py-4 font-semibold">Estado</th>
                <th className="px-5 py-4 text-center font-semibold">
                  Contraseña
                </th>
                <th className="px-5 py-4 text-center font-semibold">
                  Acción
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D8DED8]">
              {cuentas.map((cuenta) => (
                <tr
                  key={cuenta.id}
                  className="transition hover:bg-[#F4F6F3]"
                >
                  <td className="px-5 py-4 font-semibold text-gray-800">
                    {cuenta.nombre}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {cuenta.username}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        cuenta.rol === 'ADMIN'
                          ? 'bg-[#E8BD55] text-[#62420A]'
                          : 'bg-[#78A9DF] text-[#173D69]'
                      }`}
                    >
                      {cuenta.rol === 'ADMIN' ? (
                        <ShieldCheck size={14} />
                      ) : (
                        <Users size={14} />
                      )}

                      {cuenta.rol === 'ADMIN'
                        ? 'Administrador'
                        : 'Personal'}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        cuenta.activo
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {cuenta.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setCuentaPassword(cuenta.id)
                        setNuevaPassword('')
                        setMostrarNuevaPassword(false)
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#E8BD55]/20 px-3 py-2 text-xs font-semibold text-[#62420A] transition hover:bg-[#E8BD55]/40"
                    >
                      <KeyRound size={15} />
                      Restablecer
                    </button>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        solicitarCambioEstado(
                          cuenta.id,
                          cuenta.nombre,
                          !cuenta.activo,
                        )
                      }
                      className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        cuenta.activo
                          ? 'bg-red-50 text-red-700 hover:bg-red-100'
                          : 'bg-green-50 text-green-700 hover:bg-green-100'
                      }`}
                    >
                      <Power size={15} />

                      {cuenta.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}

              {cuentas.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No hay cuentas registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL DE CONFIRMACIÓN DE ESTADO */}
      {cuentaPendiente && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloConfirmacionCuenta"
            className="w-full max-w-md rounded-2xl border border-[#D8DED8] bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-[#E8BD55]/25 p-3 text-[#8A6416]">
                <AlertTriangle size={25} />
              </div>

              <div>
                <h3
                  id="tituloConfirmacionCuenta"
                  className="text-lg font-bold text-[#244A35]"
                >
                  Confirmar acción
                </h3>

                <p className="text-sm text-gray-500">
                  Verifica antes de continuar.
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-gray-700">
              ¿Estás seguro de que deseas{' '}
              <strong>
                {cuentaPendiente.activar
                  ? 'activar'
                  : 'desactivar'}
              </strong>{' '}
              la cuenta de:
            </p>

            <div className="mt-3 rounded-xl border border-[#D8DED8] bg-[#F4F6F3] p-4">
              <p className="font-bold text-[#244A35]">
                {cuentaPendiente.nombre}
              </p>
            </div>

            <p className="mt-3 text-xs text-gray-500">
              {cuentaPendiente.activar
                ? 'La persona podrá volver a ingresar al sistema con sus credenciales.'
                : 'La persona ya no podrá iniciar sesión mientras su cuenta permanezca desactivada.'}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCuentaPendiente(null)}
                className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarCambioEstado}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${
                  cuentaPendiente.activar
                    ? 'bg-[#285B43] hover:bg-[#173F32]'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Sí, {cuentaPendiente.activar ? 'activar' : 'desactivar'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* MODAL PARA RESTABLECER CONTRASEÑA */}
      {cuentaPassword && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <section className="w-full max-w-md rounded-2xl border border-[#D8DED8] bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#E8BD55]/25 p-3 text-[#62420A]">
                  <KeyRound size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-[#244A35]">
                    Restablecer contraseña
                  </h3>

                  <p className="text-xs text-gray-500">
                    {cuentas.find(
                      (cuenta) => cuenta.id === cuentaPassword,
                    )?.username}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCuentaPassword(null)
                  setNuevaPassword('')
                  setMostrarNuevaPassword(false)
                }}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                aria-label="Cerrar ventana"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Nueva contraseña
            </label>

            <div className="relative">
              <input
                type={mostrarNuevaPassword ? 'text' : 'password'}
                value={nuevaPassword}
                onChange={(event) =>
                  setNuevaPassword(event.target.value)
                }
                placeholder="Mínimo 6 caracteres"
                minLength={6}
                className="w-full rounded-xl border border-gray-300 bg-[#FAFCF9] px-4 py-3 pr-12 outline-none focus:border-[#4D9B59] focus:ring-2 focus:ring-[#4D9B59]/20"
              />

              <button
                type="button"
                onClick={() =>
                  setMostrarNuevaPassword((actual) => !actual)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#285B43]"
                aria-label={
                  mostrarNuevaPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
              >
                {mostrarNuevaPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setCuentaPassword(null)
                  setNuevaPassword('')
                  setMostrarNuevaPassword(false)
                }}
                className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={guardarNuevaPassword}
                disabled={nuevaPassword.trim().length < 6}
                className="rounded-xl bg-[#244A70] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B3857] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Guardar contraseña
              </button>
            </div>
          </section>
        </div>
      )}

      {/* MODAL DE RESULTADO: ÉXITO O ERROR */}
      {modalResultado && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="tituloResultadoCuenta"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D8DED8] bg-white shadow-2xl"
          >
            <div
              className={`h-2 w-full ${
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
                id="tituloResultadoCuenta"
                className="text-xl font-bold text-[#244A35]"
              >
                {modalResultado.titulo}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                {modalResultado.mensaje}
              </p>

              <button
                type="button"
                onClick={() => setModalResultado(null)}
                autoFocus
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
