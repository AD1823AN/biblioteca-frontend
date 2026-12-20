
import { useState } from 'react'
import type { FormEvent } from 'react'

import type {
  Usuario,
  TipoUsuario,
  EstadoUsuario,
  Genero,
} from '../../../types/usuarios.types'

import { useAuth } from '../../../context/AuthContext'

interface UserFormProps {
  usuarioInicial?: Usuario
  onSubmit: (usuario: Omit<Usuario, 'id'>) => void
  onCancel: () => void
}

export default function UserForm({
  usuarioInicial,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const { tienePermiso } = useAuth()

  const puedeGuardar = usuarioInicial
    ? tienePermiso('usuarios', 'editar')
    : tienePermiso('usuarios', 'registrar')

  const [matricula, setMatricula] = useState(
    usuarioInicial?.matricula ?? ''
  )

  const [nombre, setNombre] = useState(
    usuarioInicial?.nombre ?? ''
  )

  const [apellido1, setApellido1] = useState(
    usuarioInicial?.apellido1 ?? ''
  )

  const [apellido2, setApellido2] = useState(
    usuarioInicial?.apellido2 ?? ''
  )

  const [semestre, setSemestre] = useState(
    usuarioInicial?.semestre?.toString() ?? ''
  )

  const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario>(
    usuarioInicial?.tipoUsuario ?? 'Alumno'
  )

  const [carreraArea, setCarreraArea] = useState(
    usuarioInicial?.carreraArea ?? ''
  )

  const [estado, setEstado] = useState<EstadoUsuario>(
    usuarioInicial?.estado ?? 'Activo'
  )

  const [identificador, setIdentificador] = useState(
    usuarioInicial?.identificador ?? ''
  )

  const [genero, setGenero] = useState<Genero>(
    usuarioInicial?.genero ?? 'No especificado'
  )

  const [codigoRfid, setCodigoRfid] = useState(
    usuarioInicial?.codigoRfid ?? ''
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!puedeGuardar) return

    const nuevoUsuario: Omit<Usuario, 'id'> = {
      matricula: matricula.trim(),
      nombre: nombre.trim(),
      apellido1: apellido1.trim(),
      apellido2: apellido2.trim(),
      tipoUsuario,
      carreraArea: carreraArea.trim(),
      estado,
      codigoRfid: codigoRfid.trim() || undefined,
      identificador: identificador.trim(),
      genero,
      ...(tipoUsuario === 'Alumno'
        ? { semestre: Number(semestre) }
        : {}),
    }

    onSubmit(nuevoUsuario)
  }

  if (!puedeGuardar) {
    return null
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

        {/* Matrícula */}
        <div>
          <label
            htmlFor="matricula"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Matrícula
          </label>

          <input
            id="matricula"
            type="text"
            value={matricula}
            onChange={(event) => setMatricula(event.target.value)}
            required
            maxLength={30}
            placeholder="Ej. 2024001"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          />
        </div>

        {/* Nombre */}
        <div>
          <label
            htmlFor="nombre"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Nombre
          </label>

          <input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            required
            maxLength={100}
            placeholder="Ej. Juan"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          />
        </div>

        {/* Primer apellido */}
        <div>
          <label
            htmlFor="apellido1"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Primer apellido
          </label>

          <input
            id="apellido1"
            type="text"
            value={apellido1}
            onChange={(event) => setApellido1(event.target.value)}
            required
            maxLength={60}
            placeholder="Ej. García"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          />
        </div>

        {/* Segundo apellido */}
        <div>
          <label
            htmlFor="apellido2"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Segundo apellido
          </label>

          <input
            id="apellido2"
            type="text"
            value={apellido2}
            onChange={(event) => setApellido2(event.target.value)}
            required
            maxLength={60}
            placeholder="Ej. López"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          />
        </div>

        {/* Tipo de usuario */}
        <div>
          <label
            htmlFor="tipoUsuario"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Tipo de usuario
          </label>

          <select
            id="tipoUsuario"
            value={tipoUsuario}
            onChange={(event) =>
              setTipoUsuario(event.target.value as TipoUsuario)
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          >
            <option value="Alumno">Alumno</option>
            <option value="Docente">Docente</option>
            <option value="Administrativo">Administrativo</option>
            <option value="Visitante">Visitante</option>
          </select>
        </div>

        {/* Semestre: solo alumnos */}
        {tipoUsuario === 'Alumno' && (
          <div>
            <label
              htmlFor="semestre"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Semestre
            </label>

            <input
              id="semestre"
              type="number"
              min="1"
              max="20"
              value={semestre}
              onChange={(event) => setSemestre(event.target.value)}
              required
              placeholder="Ej. 4"
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
            />
          </div>
        )}

        {/* Carrera o área */}
        <div>
          <label
            htmlFor="carreraArea"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Carrera o área de adscripción
          </label>

          <input
            id="carreraArea"
            type="text"
            value={carreraArea}
            onChange={(event) => setCarreraArea(event.target.value)}
            required
            maxLength={100}
            placeholder="Ej. Ingeniería en Sistemas"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          />
        </div>

        {/* Identificador */}
        <div>
          <label
            htmlFor="identificador"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Identificador
          </label>

          <input
            id="identificador"
            type="text"
            value={identificador}
            onChange={(event) => setIdentificador(event.target.value)}
            required
            maxLength={50}
            placeholder="Ej. USR-005"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          />
        </div>

        {/* Código RFID */}
        <div>
          <label
            htmlFor="codigoRfid"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Código de tarjeta RFID
          </label>

          <input
            id="codigoRfid"
            type="text"
            value={codigoRfid}
            onChange={(event) => setCodigoRfid(event.target.value)}
            maxLength={50}
            placeholder="Ej. RFID-0001"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          />

          <p className="mt-2 text-xs text-gray-500">
            Código único de la tarjeta asignada al usuario.
          </p>
        </div>

        {/* Género */}
        <div>
          <label
            htmlFor="genero"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Género
          </label>

          <select
            id="genero"
            value={genero}
            onChange={(event) =>
              setGenero(event.target.value as Genero)
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          >
            <option value="No especificado">No especificado</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="Otro">Otro</option>
          </select>
        </div>

        {/* Estado */}
        <div>
          <label
            htmlFor="estado"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Estado del usuario
          </label>

          <select
            id="estado"
            value={estado}
            onChange={(event) =>
              setEstado(event.target.value as EstadoUsuario)
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
          >
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>
        </div>
      </div>

      {/* Botones */}
      <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#315F86]/30 hover:bg-[#315F86]/5 hover:text-[#315F86]"
        >
          Cancelar
        </button>

        <button
          type="submit"
          className="rounded-xl bg-[#315F86] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#274D6D]"
        >
          {usuarioInicial ? 'Actualizar usuario' : 'Guardar usuario'}
        </button>
      </div>
    </form>
  )
}
