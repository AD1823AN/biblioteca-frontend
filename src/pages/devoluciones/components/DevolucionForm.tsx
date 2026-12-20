
import { useState, type FormEvent } from 'react'

import type {
  Prestamo,
  EstadoFisicoPrestamo,
} from '../../../types/prestamos.types'

import { useAuth } from '../../../context/AuthContext'

interface DevolucionFormProps {
  prestamo: Prestamo
  onGuardar: (datos: {
    estadoFisicoDevolucion: EstadoFisicoPrestamo
    responsable: string
    observaciones: string
  }) => void
  onCancelar: () => void
  onError: (mensaje: string) => void
}

export default function DevolucionForm({
  prestamo,
  onGuardar,
  onCancelar,
  onError,
}: DevolucionFormProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeRegistrar =
    esAdmin || tienePermiso('devoluciones', 'registrar')

  const [estadoFisico, setEstadoFisico] =
    useState<EstadoFisicoPrestamo>('Bueno')

  const [responsable, setResponsable] = useState('')
  const [observaciones, setObservaciones] = useState('')

  function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // Protección del formulario antes de enviar los datos.
    if (!puedeRegistrar) {
      onError(
        'No tienes autorización para registrar devoluciones. Solicita permiso al administrador.',
      )
      return
    }

    if (!responsable.trim()) {
      onError('Ingresa el nombre del responsable que recibe el material.')
      return
    }

    if (estadoFisico === 'Dañado' && !observaciones.trim()) {
      onError('Describe el daño que presenta el material.')
      return
    }

    onGuardar({
      estadoFisicoDevolucion: estadoFisico,
      responsable: responsable.trim(),
      observaciones: observaciones.trim(),
    })
  }

  return (
    <form
      onSubmit={manejarEnvio}
      className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          Registrar devolución
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Verifica el préstamo y registra las condiciones del material.
        </p>
      </div>

      <div className="rounded-lg bg-gray-50 p-4">
        <h3 className="mb-3 text-sm font-semibold text-gray-700">
          Información del préstamo
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">ID del préstamo</p>
            <p className="font-medium text-gray-800">{prestamo.id}</p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Matrícula o clave</p>
            <p className="font-medium text-gray-800">
              {prestamo.usuario.matricula}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Usuario</p>
            <p className="font-medium text-gray-800">
              {prestamo.usuario.nombreCompleto}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Carrera o sector</p>
            <p className="font-medium text-gray-800">
              {prestamo.usuario.carreraArea}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-xs text-gray-500">Material</p>
            <p className="font-medium text-gray-800">
              {prestamo.tituloMaterial}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Fecha esperada</p>
            <p className="font-medium text-gray-800">
              {prestamo.fechaDevolucionEsperada}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Estado del préstamo</p>
            <p
              className={`font-medium ${
                prestamo.estado === 'Vencido'
                  ? 'text-red-600'
                  : 'text-blue-600'
              }`}
            >
              {prestamo.estado}
            </p>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="responsableDevolucion"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Responsable que recibe
        </label>

        <input
          id="responsableDevolucion"
          value={responsable}
          onChange={(e) => setResponsable(e.target.value)}
          placeholder="Nombre del bibliotecario"
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
        />
      </div>

      <div>
        <label
          htmlFor="estadoFisicoDevolucion"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Estado físico al devolver
        </label>

        <select
          id="estadoFisicoDevolucion"
          value={estadoFisico}
          onChange={(e) =>
            setEstadoFisico(e.target.value as EstadoFisicoPrestamo)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
        >
          <option value="Bueno">Bueno</option>
          <option value="Regular">Regular</option>
          <option value="Dañado">Dañado</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="observacionesDevolucion"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Observaciones (opcional)
        </label>

        <textarea
          id="observacionesDevolucion"
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          rows={3}
          placeholder="Describe las condiciones del material..."
          className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
        />
      </div>

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={!puedeRegistrar}
          className="rounded-lg bg-[#315F86] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#274D6D] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Registrar devolución
        </button>
      </div>
    </form>
  )
}
