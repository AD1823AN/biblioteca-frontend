
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

import type {
  Notificacion,
  TipoNotificacion,
} from '../types/notificaciones.types'

import {
  guardarNotificaciones,
  obtenerNotificaciones,
  obtenerPreferenciaSonido,
  guardarPreferenciaSonido,
} from '../services/notificaciones.service'

interface NuevaNotificacion {
  tipo: TipoNotificacion
  titulo: string
  mensaje: string
}

interface OpcionesNotificacion {
  mostrarAviso?: boolean
}

interface NotificacionesContextProps {
  notificaciones: Notificacion[]
  notificacionesNoLeidas: number
  sonidoActivado: boolean
  mostrarNotificacion: (
    datos: NuevaNotificacion,
    opciones?: OpcionesNotificacion,
  ) => void
  marcarComoLeida: (id: string) => void
  marcarTodasComoLeidas: () => void
  eliminarNotificacion: (id: string) => void
  limpiarTodasLasNotificaciones: () => void
  cambiarSonido: () => void
}

const NotificacionesContext =
  createContext<NotificacionesContextProps | null>(null)

interface NotificacionesProviderProps {
  children: ReactNode
}

export function NotificacionesProvider({
  children,
}: NotificacionesProviderProps) {
  const [notificaciones, setNotificaciones] =
    useState<Notificacion[]>(obtenerNotificaciones)

  const [sonidoActivado, setSonidoActivado] =
    useState(obtenerPreferenciaSonido)

  const [avisoActual, setAvisoActual] =
    useState<Notificacion | null>(null)

  useEffect(() => {
    guardarNotificaciones(notificaciones)
  }, [notificaciones])

  useEffect(() => {
    if (!avisoActual) return

    const temporizador = window.setTimeout(() => {
      setAvisoActual(null)
    }, 4500)

    return () => window.clearTimeout(temporizador)
  }, [avisoActual])

  // REPRODUCIR SONIDOS DIFERENTES SEGÚN EL TIPO DE NOTIFICACIÓN
  const reproducirSonido = useCallback(
    async (tipo: TipoNotificacion) => {
      if (!sonidoActivado) return

      let contexto: AudioContext | null = null

      try {
        contexto = new window.AudioContext()

        if (contexto.state === 'suspended') {
          await contexto.resume()
        }

        const sonidos: Record<
          TipoNotificacion,
          {
            frecuencias: number[]
            tipoOnda: OscillatorType
            volumen: number
            duracionNota: number
            separacion: number
          }
        > = {
          success: {
            frecuencias: [660, 784, 988],
            tipoOnda: 'sine',
            volumen: 0.18,
            duracionNota: 0.14,
            separacion: 0.16,
          },
          warning: {
            frecuencias: [784, 587],
            tipoOnda: 'triangle',
            volumen: 0.2,
            duracionNota: 0.17,
            separacion: 0.2,
          },
          error: {
            frecuencias: [392, 294, 196],
            tipoOnda: 'square',
            volumen: 0.24,
            duracionNota: 0.16,
            separacion: 0.19,
          },
          info: {
            frecuencias: [880],
            tipoOnda: 'sine',
            volumen: 0.16,
            duracionNota: 0.2,
            separacion: 0,
          },
        }

        const sonido = sonidos[tipo]
        const inicio = contexto.currentTime

        let sonidosTerminados = 0

        sonido.frecuencias.forEach((frecuencia, indice) => {
          const oscilador = contexto!.createOscillator()
          const volumen = contexto!.createGain()

          const inicioNota =
            inicio + indice * sonido.separacion

          const finNota =
            inicioNota + sonido.duracionNota

          oscilador.type = sonido.tipoOnda

          oscilador.frequency.setValueAtTime(
            frecuencia,
            inicioNota,
          )

          volumen.gain.setValueAtTime(
            0.0001,
            inicioNota,
          )

          volumen.gain.exponentialRampToValueAtTime(
            sonido.volumen,
            inicioNota + 0.02,
          )

          volumen.gain.exponentialRampToValueAtTime(
            0.0001,
            finNota,
          )

          oscilador.connect(volumen)
          volumen.connect(contexto!.destination)

          oscilador.start(inicioNota)
          oscilador.stop(finNota)

          oscilador.onended = () => {
            sonidosTerminados += 1

            if (
              sonidosTerminados ===
              sonido.frecuencias.length
            ) {
              void contexto?.close()
            }
          }
        })
      } catch (error) {
        console.warn(
          'No fue posible reproducir el sonido:',
          error,
        )

        if (contexto && contexto.state !== 'closed') {
          void contexto.close()
        }
      }
    },
    [sonidoActivado],
  )

  // REGISTRAR NOTIFICACIÓN Y REPRODUCIR SU SONIDO
  const mostrarNotificacion = useCallback(
    (
      datos: NuevaNotificacion,
      opciones: OpcionesNotificacion = {},
    ) => {
      const nuevaNotificacion: Notificacion = {
        id: crypto.randomUUID(),
        tipo: datos.tipo,
        titulo: datos.titulo,
        mensaje: datos.mensaje,
        fecha: new Date().toISOString(),
        leida: false,
      }

      setNotificaciones((actuales) =>
        [nuevaNotificacion, ...actuales].slice(0, 100),
      )

      if (opciones.mostrarAviso !== false) {
        setAvisoActual(nuevaNotificacion)
      }

      reproducirSonido(datos.tipo)
    },
    [reproducirSonido],
  )

  // MARCAR UNA NOTIFICACIÓN COMO LEÍDA
  const marcarComoLeida = useCallback((id: string) => {
    setNotificaciones((actuales) =>
      actuales.map((notificacion) =>
        notificacion.id === id
          ? { ...notificacion, leida: true }
          : notificacion,
      ),
    )
  }, [])

  // MARCAR TODAS COMO LEÍDAS
  const marcarTodasComoLeidas = useCallback(() => {
    setNotificaciones((actuales) =>
      actuales.map((notificacion) => ({
        ...notificacion,
        leida: true,
      })),
    )
  }, [])

  // ELIMINAR UNA NOTIFICACIÓN INDIVIDUAL
  const eliminarNotificacion = useCallback((id: string) => {
    setNotificaciones((actuales) =>
      actuales.filter(
        (notificacion) => notificacion.id !== id,
      ),
    )

    setAvisoActual((actual) =>
      actual?.id === id ? null : actual,
    )
  }, [])

  // LIMPIAR TODO EL HISTORIAL
  const limpiarTodasLasNotificaciones = useCallback(() => {
    setNotificaciones([])
    setAvisoActual(null)
  }, [])

  // ACTIVAR O DESACTIVAR SONIDOS
  const cambiarSonido = useCallback(() => {
    setSonidoActivado((actual) => {
      const nuevoEstado = !actual

      guardarPreferenciaSonido(nuevoEstado)

      return nuevoEstado
    })
  }, [])

  const notificacionesNoLeidas = useMemo(
    () =>
      notificaciones.filter(
        (notificacion) => !notificacion.leida,
      ).length,
    [notificaciones],
  )

  return (
    <NotificacionesContext.Provider
      value={{
        notificaciones,
        notificacionesNoLeidas,
        sonidoActivado,
        mostrarNotificacion,
        marcarComoLeida,
        marcarTodasComoLeidas,
        eliminarNotificacion,
        limpiarTodasLasNotificaciones,
        cambiarSonido,
      }}
    >
      {children}

      {avisoActual && (
        <div
          key={avisoActual.id}
          role="status"
          aria-live="polite"
          className={`fixed right-5 top-5 z-[110] w-[calc(100%-2.5rem)] max-w-sm animate-[entradaNotificacion_0.35s_ease-out] rounded-xl border bg-white p-4 shadow-2xl ${
            avisoActual.tipo === 'success'
              ? 'border-green-200'
              : avisoActual.tipo === 'warning'
                ? 'border-amber-200'
                : avisoActual.tipo === 'error'
                  ? 'border-red-200'
                  : 'border-blue-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-bold ${
                  avisoActual.tipo === 'success'
                    ? 'text-green-800'
                    : avisoActual.tipo === 'warning'
                      ? 'text-amber-800'
                      : avisoActual.tipo === 'error'
                        ? 'text-red-800'
                        : 'text-blue-800'
                }`}
              >
                {avisoActual.titulo}
              </p>

              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                {avisoActual.mensaje}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAvisoActual(null)}
              aria-label="Cerrar notificación"
              className="rounded-lg px-2 text-gray-400 hover:bg-gray-100"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </NotificacionesContext.Provider>
  )
}

export function useNotificaciones() {
  const contexto = useContext(NotificacionesContext)

  if (!contexto) {
    throw new Error(
      'useNotificaciones debe utilizarse dentro de NotificacionesProvider.',
    )
  }

  return contexto
}
