
export interface LoginCredentials {
  username: string
  password: string
}

export type RolUsuario = 'ADMIN' | 'PERSONAL'

export type ModuloSistema =
  | 'dashboard'
  | 'usuarios'
  | 'accesos'
  | 'actividades'
  | 'libros'
  | 'inventario'
  | 'donaciones'
  | 'prestamos'
  | 'devoluciones'
  | 'adeudos'
  | 'reportes'
  | 'solicitudes'
  | 'configuracion'

export interface PermisoModulo {
  visualizar: boolean
  registrar: boolean
  editar: boolean
  eliminar: boolean
}

export type PermisosUsuario = Record<ModuloSistema, PermisoModulo>

export interface UsuarioSistema {
  id: string
  nombre: string
  username: string
  password: string
  rol: RolUsuario
  activo: boolean
  permisos: PermisosUsuario
}
