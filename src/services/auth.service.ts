
import type {
  ModuloSistema,
  PermisosUsuario,
  RolUsuario,
  UsuarioSistema,
} from '../types/auth.types'

export const CLAVE_CUENTAS = 'biblioteca_cuentas_sistema'
export const CLAVE_SESION = 'biblioteca_sesion'

const CLAVE_VERSION_PERMISOS = 'biblioteca_version_permisos'
const VERSION_PERMISOS = '4'

export const modulosSistema: ModuloSistema[] = [
  'dashboard',
  'usuarios',
  'accesos',
  'actividades',
  'libros',
  'inventario',
  'donaciones',
  'prestamos',
  'devoluciones',
  'adeudos',
  'reportes',
  'solicitudes',
  'configuracion',
]

export function crearPermisosVacios(): PermisosUsuario {
  return Object.fromEntries(
    modulosSistema.map((modulo) => [
      modulo,
      {
        visualizar: false,
        registrar: false,
        editar: false,
        eliminar: false,
      },
    ]),
  ) as PermisosUsuario
}

export function crearPermisosAdmin(): PermisosUsuario {
  const permisos = crearPermisosVacios()

  modulosSistema.forEach((modulo) => {
    permisos[modulo] = {
      visualizar: true,
      registrar: true,
      editar: true,
      eliminar: true,
    }
  })

  return permisos
}

// Personal comienza sin permisos operativos.
// El administrador asigna los permisos desde Configuración.
export function crearPermisosPersonal(): PermisosUsuario {
  const permisos = crearPermisosVacios()

  permisos.dashboard.visualizar = true

  return permisos
}

function generarId(): string {
  return `cuenta-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function obtenerCuentasIniciales(): UsuarioSistema[] {
  return [
    {
      id: 'admin-inicial',
      nombre: 'Administrador principal',
      username: 'admin',
      password: 'Admin123*',
      rol: 'ADMIN',
      activo: true,
      permisos: crearPermisosAdmin(),
    },
    {
      id: 'personal-inicial',
      nombre: 'Personal de biblioteca',
      username: 'personal1',
      password: 'Personal123*',
      rol: 'PERSONAL',
      activo: true,
      permisos: crearPermisosPersonal(),
    },
  ]
}

function normalizarPermisos(
  guardados: unknown,
  rol: RolUsuario,
): PermisosUsuario {
  if (rol === 'ADMIN') {
    return crearPermisosAdmin()
  }

  const resultado = crearPermisosVacios()

  if (!guardados || typeof guardados !== 'object') {
    return crearPermisosPersonal()
  }

  const datos = guardados as Partial<PermisosUsuario>

  modulosSistema.forEach((modulo) => {
    const acciones = datos[modulo]

    if (!acciones || typeof acciones !== 'object') {
      return
    }

    const visualizar = acciones.visualizar === true

    resultado[modulo] = {
      visualizar,
      registrar: visualizar && acciones.registrar === true,
      editar: visualizar && acciones.editar === true,
      eliminar: visualizar && acciones.eliminar === true,
    }
  })

  return resultado
}

function normalizarCuentas(datos: unknown): UsuarioSistema[] {
  const iniciales = obtenerCuentasIniciales()

  if (!Array.isArray(datos)) {
    return iniciales
  }

  const cuentas: UsuarioSistema[] = datos
    .filter(
      (cuenta): cuenta is Record<string, unknown> =>
        Boolean(cuenta) && typeof cuenta === 'object',
    )
    .map((cuenta) => {
      const username = String(cuenta.username ?? '').trim()
      const rolTexto = String(cuenta.rol ?? '').toUpperCase()

      const rol: RolUsuario =
        rolTexto === 'ADMIN' || rolTexto === 'ADMINISTRADOR'
          ? 'ADMIN'
          : 'PERSONAL'

      return {
        id: String(cuenta.id ?? generarId()),
        nombre: String(cuenta.nombre ?? 'Usuario'),
        username,
        password: String(cuenta.password ?? ''),
        rol,
        activo: cuenta.activo !== false,
        permisos: normalizarPermisos(cuenta.permisos, rol),
      }
    })
    .filter((cuenta) => cuenta.username.length > 0)

  const cuentaAnterior = cuentas.find(
    (cuenta) =>
      cuenta.username.toLowerCase() === 'personal' &&
      cuenta.rol === 'PERSONAL',
  )

  const existePersonal1 = cuentas.some(
    (cuenta) => cuenta.username.toLowerCase() === 'personal1',
  )

  if (cuentaAnterior && !existePersonal1) {
    cuentaAnterior.username = 'personal1'
  }

  if (!cuentas.some((cuenta) => cuenta.username.toLowerCase() === 'admin')) {
    cuentas.unshift(iniciales[0])
  }

  if (!cuentas.some((cuenta) => cuenta.username.toLowerCase() === 'personal1')) {
    cuentas.push(iniciales[1])
  }

  // Migración única de la cuenta de prueba personal1.
  // Las demás cuentas conservan los permisos que el administrador les asignó.
  const version = localStorage.getItem(CLAVE_VERSION_PERMISOS)

  if (version !== VERSION_PERMISOS) {
    const personalInicial = cuentas.find(
      (cuenta) =>
        cuenta.username.toLowerCase() === 'personal1' &&
        cuenta.rol === 'PERSONAL',
    )

    if (personalInicial) {
      personalInicial.permisos = crearPermisosPersonal()
    }

    localStorage.setItem(CLAVE_VERSION_PERMISOS, VERSION_PERMISOS)
  }

  return cuentas
}

export function leerCuentas(): UsuarioSistema[] {
  try {
    const guardadas = localStorage.getItem(CLAVE_CUENTAS)

    if (!guardadas) {
      const iniciales = obtenerCuentasIniciales()
      guardarCuentas(iniciales)
      return iniciales
    }

    const cuentas = normalizarCuentas(JSON.parse(guardadas))
    guardarCuentas(cuentas)

    return cuentas
  } catch (error) {
    console.error('No se pudieron recuperar las cuentas:', error)
    return obtenerCuentasIniciales()
  }
}

export function guardarCuentas(cuentas: UsuarioSistema[]): void {
  localStorage.setItem(CLAVE_CUENTAS, JSON.stringify(cuentas))
}

export function leerSesion(): string | null {
  return localStorage.getItem(CLAVE_SESION)
}

export function guardarSesion(usuarioId: string): void {
  localStorage.setItem(CLAVE_SESION, usuarioId)
}

export function eliminarSesion(): void {
  localStorage.removeItem(CLAVE_SESION)
}

export function buscarCuentaPorUsuario(
  username: string,
  cuentas: UsuarioSistema[],
): UsuarioSistema | undefined {
  return cuentas.find(
    (cuenta) =>
      cuenta.username.toLowerCase() === username.trim().toLowerCase(),
  )
}
