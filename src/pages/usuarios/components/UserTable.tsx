
import { Eye, Pencil, Power } from 'lucide-react'
import type { Usuario } from '../../../types/usuarios.types'
import UserStatusBadge from './UserStatusBadge'

interface UserTableProps {
  usuarios: Usuario[]
  onConsultar: (usuario: Usuario) => void
  onEditar: (usuario: Usuario) => void
  onCambiarEstado: (usuario: Usuario) => void
  puedeEditar: boolean
}

export default function UserTable({
  usuarios,
  onConsultar,
  onEditar,
  onCambiarEstado,
  puedeEditar,
}: UserTableProps) {
  if (usuarios.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="text-sm text-gray-500">
          No se encontraron usuarios.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[1200px] text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-5 py-4">Matrícula</th>
            <th className="px-5 py-4">Nombre completo</th>
            <th className="px-5 py-4">Tipo de usuario</th>
            <th className="px-5 py-4">Semestre</th>
            <th className="px-5 py-4">Carrera / Área</th>
            <th className="px-5 py-4">Identificador</th>
            <th className="px-5 py-4">Estado</th>
            <th className="px-5 py-4 text-center">Acciones</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {usuarios.map((usuario) => {
            const nombreCompleto = [
              usuario.nombre,
              usuario.apellido1,
              usuario.apellido2,
            ]
              .filter((parte) => parte?.trim())
              .join(' ')

            const esAlumno = usuario.tipoUsuario === 'Alumno'

            return (
              <tr
                key={usuario.id}
                className="transition hover:bg-gray-50"
              >
                <td className="px-5 py-4 font-medium text-gray-800">
                  {usuario.matricula || 'No registrada'}
                </td>

                <td className="px-5 py-4 text-gray-700">
                  {nombreCompleto || 'Sin nombre'}
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {usuario.tipoUsuario}
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {esAlumno
                    ? usuario.semestre
                      ? `${usuario.semestre}°`
                      : 'Sin asignar'
                    : '—'}
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {usuario.carreraArea || 'No especificada'}
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {usuario.identificador}
                </td>

                <td className="px-5 py-4">
                  <UserStatusBadge estado={usuario.estado} />
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onConsultar(usuario)}
                      title="Consultar usuario"
                      aria-label={`Consultar a ${nombreCompleto}`}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-blue-600"
                    >
                      <Eye size={18} />
                    </button>

                    {puedeEditar && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditar(usuario)}
                          title="Editar usuario"
                          aria-label={`Editar a ${nombreCompleto}`}
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onCambiarEstado(usuario)}
                          title={
                            usuario.estado === 'Activo'
                              ? 'Desactivar usuario'
                              : 'Activar usuario'
                          }
                          aria-label={
                            usuario.estado === 'Activo'
                              ? `Desactivar a ${nombreCompleto}`
                              : `Activar a ${nombreCompleto}`
                          }
                          className={`rounded-lg p-2 transition ${
                            usuario.estado === 'Activo'
                              ? 'text-gray-500 hover:bg-red-50 hover:text-red-600'
                              : 'text-gray-500 hover:bg-green-50 hover:text-green-600'
                          }`}
                        >
                          <Power size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
