
import { useState, type FormEvent } from 'react'

import type { Prestamo } from '../../../types/prestamos.types'
import { useAuth } from '../../../context/AuthContext'

interface RenovacionFormProps {
  prestamo: Prestamo
  onGuardar: (datos: {
    nuevaFechaDevolucion: string
    responsable: string
    observaciones: string
  }) => void
  onCancelar: () => void
  onError: (mensaje: string) => void
}

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number)
  const resultado = new Date(anio, mes - 1, dia)

  resultado.setDate(resultado.getDate() + dias)

  const nuevoAnio = resultado.getFullYear()
  const nuevoMes = String(resultado.getMonth() + 1).padStart(2, '0')
  const nuevoDia = String(resultado.getDate()).padStart(2, '0')

  return `${nuevoAnio}-${nuevoMes}-${nuevoDia}`
}

function formatearFecha(fecha: string): string {
  if (!fecha) return 'Sin fecha'

  const [anio, mes, dia] = fecha.split('-')

  if (!anio || !mes || !dia) return fecha

  return `${dia}/${mes}/${anio}`
}

export default function RenovacionForm({
  prestamo,
  onGuardar,
  onCancelar,
  onError,
}: RenovacionFormProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeRegistrar =
    esAdmin || tienePermiso('devoluciones', 'registrar')

  const [nuevaFecha, setNuevaFecha] = useState('')
  const [responsable, setResponsable] = useState('')
  const [observaciones, setObservaciones] = useState('')

  const hoy = obtenerFechaLocal()
  const esVisitante = prestamo.usuario.tipoUsuario === 'Visitante'

  const estaVencido =
    prestamo.estado === 'Vencido' ||
    prestamo.fechaDevolucionEsperada < hoy

  const fechaMinima = estaVencido
    ? sumarDias(hoy, 1)
    : sumarDias(prestamo.fechaDevolucionEsperada, 1)

  function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // Verificar autorización antes de procesar la renovación.
    if (!puedeRegistrar) {
      onError(
        'No tienes autorización para registrar renovaciones. Solicita permiso al administrador.',
      )
      return
    }

    if (esVisitante) {
      onError(
        'Los visitantes no pueden renovar préstamos. Deben devolver el material en la fecha establecida, incluso cuando tengan autorización de salida externa.',
      )
      return
    }

    if (
      prestamo.estado !== 'Prestado' &&
      prestamo.estado !== 'Vencido'
    ) {
      onError(
        'Este préstamo ya no está pendiente de devolución y no puede renovarse.',
      )
      return
    }

    if (!responsable.trim()) {
      onError('Ingresa el nombre del responsable de la renovación.')
      return
    }

    if (!nuevaFecha) {
      onError('Selecciona la nueva fecha de devolución.')
      return
    }

    if (nuevaFecha <= hoy) {
      onError(
        'La nueva fecha de devolución debe ser posterior al día de hoy.',
      )
      return
    }

    if (
      !estaVencido &&
      nuevaFecha <= prestamo.fechaDevolucionEsperada
    ) {
      onError(
        'La nueva fecha debe ser posterior a la fecha de devolución actual.',
      )
      return
    }

    onGuardar({
      nuevaFechaDevolucion: nuevaFecha,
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
          Renovar préstamo
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Registra la nueva fecha de devolución del material.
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
            <p className="text-xs text-gray-500">Tipo de usuario</p>
            <p className="font-medium text-gray-800">
              {prestamo.usuario.tipoUsuario}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Material</p>
            <p className="font-medium text-gray-800">
              {prestamo.tituloMaterial}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">
              Fecha actual de devolución
            </p>
            <p className="font-medium text-gray-800">
              {formatearFecha(prestamo.fechaDevolucionEsperada)}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">
              Renovaciones realizadas
            </p>
            <p className="font-medium text-gray-800">
              {prestamo.contadorRenovaciones ?? 0}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Estado del préstamo</p>
            <p
              className={`font-semibold ${
                estaVencido ? 'text-red-600' : 'text-green-700'
              }`}
            >
              {estaVencido ? 'Vencido' : 'Activo'}
            </p>
          </div>
        </div>
      </div>

      {esVisitante ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <span className="text-xl" aria-hidden="true">
              ⚠️
            </span>

            <div>
              <h3 className="font-semibold text-amber-800">
                Renovación no permitida
              </h3>

              <p className="mt-1 text-sm text-amber-700">
                Los visitantes no pueden renovar préstamos. El material
                debe devolverse en la fecha establecida. Esta restricción
                también aplica cuando la salida del material fue autorizada
                por la encargada.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {!puedeRegistrar && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <h3 className="font-semibold text-red-800">
                Permiso no disponible
              </h3>
              <p className="mt-1 text-sm text-red-700">
                Tu cuenta no tiene autorización para registrar renovaciones.
                Solicita este permiso al administrador.
              </p>
            </div>
          )}

          {estaVencido && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-4">
              <h3 className="font-semibold text-red-800">
                Préstamo vencido
              </h3>
              <p className="mt-1 text-sm text-red-700">
                Este préstamo ya superó su fecha límite. Si la encargada
                autoriza la renovación, registra una nueva fecha posterior
                a hoy. Al guardar, el préstamo volverá a estar activo.
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="responsableRenovacion"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Responsable de la renovación
            </label>

            <input
              id="responsableRenovacion"
              type="text"
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
              placeholder="Nombre del responsable"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="nuevaFechaDevolucion"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Nueva fecha de devolución
            </label>

            <input
              id="nuevaFechaDevolucion"
              type="date"
              min={fechaMinima}
              value={nuevaFecha}
              onChange={(e) => setNuevaFecha(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-xs text-gray-500">
              La fecha debe ser posterior al día de hoy.
            </p>
          </div>

          <div>
            <label
              htmlFor="observacionesRenovacion"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Observaciones (opcional)
            </label>

            <textarea
              id="observacionesRenovacion"
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Motivo de la renovación o autorización de la encargada..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </>
      )}

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>

        {!esVisitante && (
          <button
            type="submit"
            disabled={!puedeRegistrar}
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Registrar renovación
          </button>
        )}
      </div>
    </form>
  )
}
