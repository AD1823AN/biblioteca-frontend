
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import type {
  LoginCredentials,
  ModuloSistema,
  PermisoModulo,
  PermisosUsuario,
  UsuarioSistema,
} from '../types/auth.types'

import {
  leerCuentas,
  leerSesion,
  guardarCuentas,
  guardarSesion,
  eliminarSesion,
  crearPermisosAdmin,
  crearPermisosPersonal,
  crearPermisosVacios,
  buscarCuentaPorUsuario,
  modulosSistema,
} from '../services/auth.service'

interface ResultadoLogin {
  correcto: boolean
  mensaje: string
}

interface AuthContextType {
  usuario: UsuarioSistema | null
  cuentas: UsuarioSistema[]
  autenticado: boolean
  esAdmin: boolean
  iniciarSesion: (credenciales: LoginCredentials) => ResultadoLogin
  cerrarSesion: () => void
  tienePermiso: (
    modulo: ModuloSistema,
    accion: keyof PermisoModulo,
  ) => boolean
  crearCuenta: (
    datos: Omit<UsuarioSistema, 'id' | 'permisos'> & {
      permisos?: PermisosUsuario
    },
  ) => ResultadoLogin
  actualizarPermisos: (
    id: string,
    permisos: PermisosUsuario,
  ) => void
  cambiarEstadoCuenta: (id: string) => ResultadoLogin
  restablecerPassword: (
    id: string,
    nuevaPassword: string,
  ) => ResultadoLogin
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function generarId(): string {
  return `cuenta-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [cuentas, setCuentas] = useState<UsuarioSistema[]>(leerCuentas)
  const [usuarioId, setUsuarioId] = useState<string | null>(leerSesion)

  useEffect(() => {
    guardarCuentas(cuentas)
  }, [cuentas])

  const usuario = useMemo(
    () =>
      cuentas.find(
        (cuenta) => cuenta.id === usuarioId && cuenta.activo,
      ) ?? null,
    [cuentas, usuarioId],
  )

  const autenticado = Boolean(usuario)
  const esAdmin = usuario?.rol === 'ADMIN'

  const iniciarSesion = useCallback(
    (credenciales: LoginCredentials): ResultadoLogin => {
      const cuenta = buscarCuentaPorUsuario(
        credenciales.username,
        cuentas,
      )

      if (!cuenta || cuenta.password !== credenciales.password) {
        return {
          correcto: false,
          mensaje: 'El usuario o la contraseña son incorrectos.',
        }
      }

      if (!cuenta.activo) {
        return {
          correcto: false,
          mensaje: 'Esta cuenta se encuentra desactivada.',
        }
      }

      guardarSesion(cuenta.id)
      setUsuarioId(cuenta.id)

      return {
        correcto: true,
        mensaje: 'Inicio de sesión correcto.',
      }
    },
    [cuentas],
  )

  const cerrarSesion = useCallback(() => {
    eliminarSesion()
    setUsuarioId(null)
  }, [])

  const tienePermiso = useCallback(
    (
      modulo: ModuloSistema,
      accion: keyof PermisoModulo,
    ): boolean => {
      if (!usuario || !usuario.activo) return false

      if (usuario.rol === 'ADMIN') return true

      const permisos = usuario.permisos?.[modulo]

      if (!permisos) return false

      if (accion === 'visualizar') {
        return permisos.visualizar === true
      }

      return (
        permisos.visualizar === true &&
        permisos[accion] === true
      )
    },
    [usuario],
  )

  const crearCuenta = useCallback(
    (
      datos: Omit<UsuarioSistema, 'id' | 'permisos'> & {
        permisos?: PermisosUsuario
      },
    ): ResultadoLogin => {
      if (!esAdmin) {
        return {
          correcto: false,
          mensaje: 'Solo el administrador puede crear cuentas.',
        }
      }

      const username = datos.username.trim()

      if (!username || !datos.nombre.trim() || !datos.password.trim()) {
        return {
          correcto: false,
          mensaje: 'Completa todos los datos de la cuenta.',
        }
      }

      if (datos.password.length < 6) {
        return {
          correcto: false,
          mensaje: 'La contraseña debe tener al menos 6 caracteres.',
        }
      }

      const existe = cuentas.some(
        (cuenta) =>
          cuenta.username.toLowerCase() === username.toLowerCase(),
      )

      if (existe) {
        return {
          correcto: false,
          mensaje: 'Ya existe una cuenta con ese nombre de usuario.',
        }
      }

      const nuevaCuenta: UsuarioSistema = {
        id: generarId(),
        nombre: datos.nombre.trim(),
        username,
        password: datos.password,
        rol: datos.rol,
        activo: datos.activo,
        permisos:
          datos.rol === 'ADMIN'
            ? crearPermisosAdmin()
            : datos.permisos ?? crearPermisosPersonal(),
      }

      setCuentas((anteriores) => [...anteriores, nuevaCuenta])

      return {
        correcto: true,
        mensaje: 'La cuenta se creó correctamente. Ahora puedes asignarle sus permisos.',
      }
    },
    [cuentas, esAdmin],
  )

  const actualizarPermisos = useCallback(
    (id: string, permisos: PermisosUsuario) => {
      if (!esAdmin) return

      setCuentas((anteriores) =>
        anteriores.map((cuenta) => {
          if (cuenta.id !== id || cuenta.rol !== 'PERSONAL') {
            return cuenta
          }

          const permisosNuevos = crearPermisosVacios()

          modulosSistema.forEach((modulo) => {
            const acciones = permisos?.[modulo]
            const visualizar = acciones?.visualizar === true

            permisosNuevos[modulo] = {
              visualizar,
              registrar: visualizar && acciones?.registrar === true,
              editar: visualizar && acciones?.editar === true,
              eliminar: visualizar && acciones?.eliminar === true,
            }
          })

          return {
            ...cuenta,
            permisos: permisosNuevos,
          }
        }),
      )
    },
    [esAdmin],
  )

  const cambiarEstadoCuenta = useCallback(
    (id: string): ResultadoLogin => {
      if (!esAdmin) {
        return {
          correcto: false,
          mensaje: 'Solo el administrador puede modificar cuentas.',
        }
      }

      const cuenta = cuentas.find((item) => item.id === id)

      if (!cuenta) {
        return {
          correcto: false,
          mensaje: 'No se encontró la cuenta.',
        }
      }

      if (cuenta.id === usuario?.id) {
        return {
          correcto: false,
          mensaje: 'No puedes desactivar tu propia cuenta.',
        }
      }

      if (cuenta.rol === 'ADMIN' && cuenta.activo) {
        const administradoresActivos = cuentas.filter(
          (item) => item.rol === 'ADMIN' && item.activo,
        ).length

        if (administradoresActivos <= 1) {
          return {
            correcto: false,
            mensaje: 'Debe existir al menos un administrador activo.',
          }
        }
      }

      setCuentas((anteriores) =>
        anteriores.map((item) =>
          item.id === id ? { ...item, activo: !item.activo } : item,
        ),
      )

      return {
        correcto: true,
        mensaje: cuenta.activo
          ? 'La cuenta se desactivó correctamente.'
          : 'La cuenta se activó correctamente.',
      }
    },
    [cuentas, esAdmin, usuario],
  )

  const restablecerPassword = useCallback(
    (id: string, nuevaPassword: string): ResultadoLogin => {
      if (!esAdmin) {
        return {
          correcto: false,
          mensaje: 'Solo el administrador puede restablecer contraseñas.',
        }
      }

      if (nuevaPassword.trim().length < 6) {
        return {
          correcto: false,
          mensaje: 'La contraseña debe tener al menos 6 caracteres.',
        }
      }

      const existe = cuentas.some((cuenta) => cuenta.id === id)

      if (!existe) {
        return {
          correcto: false,
          mensaje: 'No se encontró la cuenta.',
        }
      }

      setCuentas((anteriores) =>
        anteriores.map((cuenta) =>
          cuenta.id === id
            ? { ...cuenta, password: nuevaPassword }
            : cuenta,
        ),
      )

      return {
        correcto: true,
        mensaje: 'La contraseña se restableció correctamente.',
      }
    },
    [cuentas, esAdmin],
  )

  const valor = useMemo(
    () => ({
      usuario,
      cuentas,
      autenticado,
      esAdmin,
      iniciarSesion,
      cerrarSesion,
      tienePermiso,
      crearCuenta,
      actualizarPermisos,
      cambiarEstadoCuenta,
      restablecerPassword,
    }),
    [
      usuario,
      cuentas,
      autenticado,
      esAdmin,
      iniciarSesion,
      cerrarSesion,
      tienePermiso,
      crearCuenta,
      actualizarPermisos,
      cambiarEstadoCuenta,
      restablecerPassword,
    ],
  )

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const contexto = useContext(AuthContext)

  if (!contexto) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.')
  }

  return contexto
}
