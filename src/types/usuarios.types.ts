
export type TipoUsuario =
  | 'Alumno'
  | 'Docente'
  | 'Administrativo'
  | 'Visitante'

export type EstadoUsuario =
  | 'Activo'
  | 'Inactivo'

export type Genero =
  | 'Masculino'
  | 'Femenino'
  | 'Otro'
  | 'No especificado'

export interface Usuario {
  id: number
  matricula: string
  nombre: string
   apellido1: string;
   apellido2: string;
  semestre?: number;
  tipoUsuario: TipoUsuario
  carreraArea: string
  estado: EstadoUsuario
  identificador: string
  genero: Genero
   // Identificación RFID
  codigoRfid?: string;
}
