
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'

import type { Usuario } from '../../../types/usuarios.types'
import { useAuth } from '../../../context/AuthContext'

export interface DatosSolicitud {
  usuarioId: number
  nombreSolicitante: string
  matriculaSolicitante: string
  carreraAreaSolicitante: string
  tituloSolicitado: string
  autor: string
  motivo: string
  observaciones: string
}

interface SolicitudFormProps {
  usuarios: Usuario[]
  onSubmit: (datos: DatosSolicitud) => boolean
  onValidationError: (mensaje: string) => void
  onCancel: () => void
}

const formularioInicial = {
  usuarioId: '',
  tituloSolicitado: '',
  autor: '',
  motivo: '',
  observaciones: '',
}

function normalizarTexto(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export default function SolicitudForm({
  usuarios,
  onSubmit,
  onValidationError,
  onCancel,
}: SolicitudFormProps) {
  const { tienePermiso } = useAuth()

  const puedeRegistrar = tienePermiso('solicitudes', 'registrar')

  const [datos, setDatos] = useState(formularioInicial)
  const [busquedaUsuario, setBusquedaUsuario] = useState('')

  const usuariosActivos = useMemo(
    () => usuarios.filter((usuario) => usuario.estado === 'Activo'),
    [usuarios],
  )

  const usuariosEncontrados = useMemo(() => {
    const texto = normalizarTexto(busquedaUsuario)

    if (!texto) {
      return usuariosActivos
    }

    return usuariosActivos.filter((usuario) => {
      const nombreCompleto = [
        usuario.nombre,
        usuario.apellido1,
        usuario.apellido2,
      ]
        .filter(Boolean)
        .join(' ')

      return (
        normalizarTexto(nombreCompleto).includes(texto) ||
        normalizarTexto(usuario.matricula).includes(texto)
      )
    })
  }, [usuariosActivos, busquedaUsuario])

  const usuarioSeleccionado = usuariosActivos.find(
    (usuario) => usuario.id === Number(datos.usuarioId),
  )

  function actualizarCampo(
    campo: keyof typeof formularioInicial,
    valor: string,
  ) {
    if (!puedeRegistrar) return

    setDatos((actuales) => ({
      ...actuales,
      [campo]: valor,
    }))
  }

  function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()

    if (!puedeRegistrar) {
      onValidationError(
        'No tienes permiso para registrar solicitudes.',
      )
      return
    }

    if (usuariosActivos.length === 0) {
      onValidationError(
        'No hay usuarios activos registrados. Primero registra o activa un usuario en Gestión de usuarios.',
      )
      return
    }

    if (!usuarioSeleccionado) {
      onValidationError(
        'Debes buscar y seleccionar al usuario que realiza la solicitud.',
      )
      return
    }

    if (!datos.tituloSolicitado.trim()) {
      onValidationError(
        'Debes escribir el título del material que deseas solicitar.',
      )
      return
    }

    if (!datos.autor.trim()) {
      onValidationError(
        'Debes escribir el nombre del autor del material solicitado.',
      )
      return
    }

    if (!datos.motivo.trim()) {
      onValidationError(
        'Debes seleccionar el motivo de la solicitud.',
      )
      return
    }

    const nombreCompleto = [
      usuarioSeleccionado.nombre,
      usuarioSeleccionado.apellido1,
      usuarioSeleccionado.apellido2,
    ]
      .filter(Boolean)
      .join(' ')

    const solicitudRegistrada = onSubmit({
      usuarioId: usuarioSeleccionado.id,
      nombreSolicitante: nombreCompleto,
      matriculaSolicitante: usuarioSeleccionado.matricula,
      carreraAreaSolicitante: usuarioSeleccionado.carreraArea,
      tituloSolicitado: datos.tituloSolicitado.trim(),
      autor: datos.autor.trim(),
      motivo: datos.motivo,
      observaciones: datos.observaciones.trim(),
    })

    if (solicitudRegistrada) {
      limpiarFormulario()
    }
  }

  function limpiarFormulario() {
    setDatos(formularioInicial)
    setBusquedaUsuario('')
  }

  function cancelarFormulario() {
    limpiarFormulario()
    onCancel()
  }

  if (!puedeRegistrar) {
    return null
  }

  return (
    <form onSubmit={manejarEnvio} className="space-y-6">

      {/* SELECCIÓN DEL SOLICITANTE */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-5 shadow-sm shadow-blue-100">
        <h3 className="mb-2 font-semibold text-gray-800">
          Datos del solicitante
        </h3>

        <p className="mb-4 text-sm text-gray-600">
          Busca y selecciona al usuario que realiza la solicitud.
        </p>

        <div>
          <label
            htmlFor="buscarUsuario"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Buscar usuario por nombre o matrícula *
          </label>

          <input
            id="buscarUsuario"
            type="search"
            value={busquedaUsuario}
            onChange={(evento) => {
              setBusquedaUsuario(evento.target.value)
              setDatos((actuales) => ({
                ...actuales,
                usuarioId: '',
              }))
            }}
            placeholder="Ej. Juan García o 20230001"
            className="w-full rounded-lg border border-blue-200 bg-white px-4 py-3 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="mt-4">
          <label
            htmlFor="usuarioId"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Seleccionar usuario *
          </label>

          <select
            id="usuarioId"
            value={datos.usuarioId}
            onChange={(evento) =>
              actualizarCampo('usuarioId', evento.target.value)
            }
            className="w-full rounded-lg border border-blue-200 bg-white px-4 py-3 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Selecciona un usuario</option>

            {usuariosEncontrados.map((usuario) => {
              const nombreCompleto = [
                usuario.nombre,
                usuario.apellido1,
                usuario.apellido2,
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <option key={usuario.id} value={usuario.id}>
                  {nombreCompleto} — {usuario.matricula}
                </option>
              )
            })}
          </select>

          {usuariosActivos.length === 0 && (
            <p className="mt-2 text-sm text-red-600">
              No hay usuarios activos registrados. Primero registra o activa
              un usuario en Gestión de usuarios.
            </p>
          )}

          {usuariosActivos.length > 0 &&
            usuariosEncontrados.length === 0 && (
              <p className="mt-2 text-sm text-yellow-700">
                No se encontraron usuarios con esos datos.
              </p>
            )}
        </div>

        {usuarioSeleccionado && (
          <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-green-200 bg-green-50 p-4 shadow-sm shadow-green-100 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-gray-500">
                Nombre completo
              </p>
              <p className="mt-1 font-semibold text-gray-800">
                {[
                  usuarioSeleccionado.nombre,
                  usuarioSeleccionado.apellido1,
                  usuarioSeleccionado.apellido2,
                ]
                  .filter(Boolean)
                  .join(' ')}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500">
                Matrícula
              </p>
              <p className="mt-1 font-semibold text-gray-800">
                {usuarioSeleccionado.matricula}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500">
                Carrera o área
              </p>
              <p className="mt-1 font-semibold text-gray-800">
                {usuarioSeleccionado.carreraArea}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* DATOS DEL MATERIAL */}
      <div className="rounded-lg border border-purple-200 bg-purple-50/40 p-5 shadow-sm shadow-purple-100">
        <h3 className="mb-4 font-semibold text-gray-800">
          Datos del material solicitado
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="tituloSolicitado"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Título del material *
            </label>

            <input
              id="tituloSolicitado"
              type="text"
              maxLength={200}
              value={datos.tituloSolicitado}
              onChange={(evento) =>
                actualizarCampo('tituloSolicitado', evento.target.value)
              }
              placeholder="Escribe el título del material"
              className="w-full rounded-lg border border-purple-200 bg-white px-4 py-3 shadow-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div>
            <label
              htmlFor="autor"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Autor *
            </label>

            <input
              id="autor"
              type="text"
              maxLength={150}
              value={datos.autor}
              onChange={(evento) =>
                actualizarCampo('autor', evento.target.value)
              }
              placeholder="Nombre del autor"
              className="w-full rounded-lg border border-purple-200 bg-white px-4 py-3 shadow-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="motivo"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Motivo de la solicitud *
            </label>

            <select
              id="motivo"
              value={datos.motivo}
              onChange={(evento) =>
                actualizarCampo('motivo', evento.target.value)
              }
              className="w-full rounded-lg border border-purple-200 bg-white px-4 py-3 shadow-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
            >
              <option value="">Selecciona un motivo</option>
              <option value="Apoyo académico">Apoyo académico</option>
              <option value="Investigación">Investigación</option>
              <option value="Proyecto escolar">Proyecto escolar</option>
              <option value="Consulta general">Consulta general</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
        </div>
      </div>

      {/* OBSERVACIONES */}
      <div>
        <label
          htmlFor="observaciones"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Observaciones
        </label>

        <textarea
          id="observaciones"
          rows={4}
          maxLength={500}
          value={datos.observaciones}
          onChange={(evento) =>
            actualizarCampo('observaciones', evento.target.value)
          }
          placeholder="Agrega información adicional sobre el material solicitado..."
          className="w-full resize-y rounded-lg border border-purple-200 bg-white px-4 py-3 shadow-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {datos.observaciones.length}/500 caracteres
        </p>
      </div>

      {/* BOTONES */}
      <div className="flex flex-col-reverse gap-3 border-t border-purple-100 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={cancelarFormulario}
          className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Limpiar formulario
        </button>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Enviar solicitud
        </button>
      </div>
    </form>
  )
}
