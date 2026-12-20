
import { useState } from 'react'
import {
  Bell,
  CheckCheck,
  Volume2,
  VolumeX,
  X,
  Trash2,
} from 'lucide-react'

import { useNotificaciones } from '../../../context/NotificacionesContext'

const formatoFecha = (fecha: string) =>
  new Date(fecha).toLocaleString('es-MX', {
    dateStyle: 'short',
    timeStyle: 'short',
  })

export function NotificationBell() {
  const [abierto, setAbierto] = useState(false)

  const {
    notificaciones,
    notificacionesNoLeidas,
    sonidoActivado,
    marcarComoLeida,
    marcarTodasComoLeidas,
    eliminarNotificacion,
    limpiarTodasLasNotificaciones,
    cambiarSonido,
  } = useNotificaciones()

 const limpiarHistorial = () => {
  limpiarTodasLasNotificaciones()
}

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAbierto((actual) => !actual)}
        aria-label={`Notificaciones: ${notificacionesNoLeidas} sin leer`}
        aria-expanded={abierto}
        className="relative rounded-xl p-2.5 text-[#193C2A] transition hover:bg-[#E9EDE7]"
      >
        <Bell
          size={23}
          className={
            notificacionesNoLeidas > 0
              ? 'animate-bounce'
              : ''
          }
        />

        {notificacionesNoLeidas > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-[#F8F7F2]">
            {notificacionesNoLeidas > 99
              ? '99+'
              : notificacionesNoLeidas}
          </span>
        )}
      </button>

      {abierto && (
        <div className="absolute right-0 top-full z-[100] mt-3 w-[min(90vw,380px)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          {/* ENCABEZADO */}
          <div className="flex items-center justify-between border-b border-gray-100 p-4">
            <div>
              <h3 className="font-bold text-gray-800">
                Notificaciones
              </h3>

              <p className="text-xs text-gray-500">
                {notificacionesNoLeidas} pendientes de leer
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={limpiarHistorial}
                disabled={notificaciones.length === 0}
                aria-label="Limpiar todas las notificaciones"
                title="Limpiar todas las notificaciones"
                className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Trash2 size={15} />
                Limpiar
              </button>

              <button
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar notificaciones"
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* ACCIONES */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <button
              type="button"
              onClick={marcarTodasComoLeidas}
              disabled={notificacionesNoLeidas === 0}
              className="flex items-center gap-2 text-xs font-medium text-[#193C2A] hover:underline disabled:opacity-40"
            >
              <CheckCheck size={15} />
              Marcar todas como leídas
            </button>

            <button
              type="button"
              onClick={cambiarSonido}
              className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-900"
            >
              {sonidoActivado ? (
                <Volume2 size={16} />
              ) : (
                <VolumeX size={16} />
              )}

              Sonido {sonidoActivado ? 'activado' : 'desactivado'}
            </button>
          </div>

          {/* LISTA DE NOTIFICACIONES */}
          <div className="max-h-[400px] overflow-y-auto">
            {notificaciones.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Bell
                  className="mx-auto mb-3 text-gray-300"
                  size={30}
                />

                <p className="text-sm font-medium text-gray-600">
                  No tienes notificaciones
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Aquí aparecerán los avisos del sistema.
                </p>
              </div>
            ) : (
              notificaciones.map((notificacion) => (
                <div
                  key={notificacion.id}
                  className={`flex items-start border-b border-gray-100 transition hover:bg-gray-50 ${
                    notificacion.leida
                      ? 'bg-white'
                      : 'bg-green-50/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      marcarComoLeida(notificacion.id)
                    }
                    className="min-w-0 flex-1 p-4 text-left"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                          notificacion.tipo === 'success'
                            ? 'bg-green-500'
                            : notificacion.tipo === 'warning'
                              ? 'bg-amber-500'
                              : notificacion.tipo === 'error'
                                ? 'bg-red-500'
                                : 'bg-blue-500'
                        }`}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-800">
                            {notificacion.titulo}
                          </p>

                          {!notificacion.leida && (
                            <span className="shrink-0 text-[10px] font-semibold text-green-700">
                              NUEVA
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-gray-600">
                          {notificacion.mensaje}
                        </p>

                        <p className="mt-2 text-[11px] text-gray-400">
                          {formatoFecha(notificacion.fecha)}
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* ELIMINAR UNA NOTIFICACIÓN */}
                  <button
                    type="button"
                    onClick={() =>
                      eliminarNotificacion(notificacion.id)
                    }
                    aria-label={`Eliminar notificación: ${notificacion.titulo}`}
                    title="Eliminar notificación"
                    className="mr-2 mt-3 rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
