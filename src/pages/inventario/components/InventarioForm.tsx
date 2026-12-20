
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'

import type {
  Libro,
  EstadoEjemplar,
} from '../../../types/libros.types'

import type {
  ModalidadInventario,
  TipoMovimientoInventario,
} from '../../../types/inventario.types'

import {
  actualizarModalidadInventario,
  obtenerConfiguracionMaterial,
  registrarMovimientoInventario,
} from '../../../services/inventario.service'

import { useAuth } from '../../../context/AuthContext'

interface Props {
  libros: Libro[]
  onGuardar: () => void
  onCancelar: () => void
}

const estados: EstadoEjemplar[] = [
  'Disponible',
  'Prestado',
  'En reparación',
  'Extraviado',
  'Dado de baja',
]

const tiposMovimiento: TipoMovimientoInventario[] = [
  'Alta',
  'Baja',
  'Ajuste',
  'Cambio de estado',
]

function normalizarTexto(valor: string): string {
  return valor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export default function InventarioForm({
  libros,
  onGuardar,
  onCancelar,
}: Props) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeRegistrar =
    esAdmin || tienePermiso('inventario', 'registrar')

  const [idMaterial, setIdMaterial] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [mostrarResultados, setMostrarResultados] = useState(false)

  const [tipoMovimiento, setTipoMovimiento] =
    useState<TipoMovimientoInventario>('Alta')

  const [cantidad, setCantidad] = useState('1')

  const [estado, setEstado] =
    useState<EstadoEjemplar>('Disponible')

  const [estadoAnterior, setEstadoAnterior] =
    useState<EstadoEjemplar>('Disponible')

  const [estadoNuevo, setEstadoNuevo] =
    useState<EstadoEjemplar>('En reparación')

  const [motivo, setMotivo] = useState('')
  const [responsable, setResponsable] = useState('')

  const [modalidad, setModalidad] =
    useState<ModalidadInventario>('Cantidad')

  const [error, setError] = useState('')

  const materialesActivos = useMemo(
    () => libros.filter(
      libro => libro.estado === 'Activo',
    ),
    [libros],
  )

  const materialSeleccionado = useMemo(
    () => libros.find(
      libro => libro.id === Number(idMaterial),
    ),
    [libros, idMaterial],
  )

  const resultados = useMemo(() => {
    const termino = normalizarTexto(busqueda)

    if (!termino) {
      return []
    }

    return materialesActivos
      .filter(libro => {
        const autores = (libro.autores ?? []).join(' ')

        const campos = [
          libro.titulo,
          autores,
          libro.isbn ?? '',
          libro.claveInterna ?? '',
          libro.editorial ?? '',
        ]

        return campos.some(campo =>
          normalizarTexto(String(campo)).includes(termino),
        )
      })
      .slice(0, 10)
  }, [busqueda, materialesActivos])

  function seleccionarMaterial(libro: Libro) {
    if (!puedeRegistrar) {
      setError(
        'No tienes autorización para registrar movimientos en el inventario.',
      )
      return
    }

    setIdMaterial(String(libro.id))
    setBusqueda('')
    setMostrarResultados(false)
    setError('')

    const configuracion = obtenerConfiguracionMaterial(libro)

    setModalidad(configuracion.modalidad)
  }

  function quitarMaterial() {
    setIdMaterial('')
    setBusqueda('')
    setMostrarResultados(false)
    setError('')
  }

  function guardarMovimiento(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    // Validar el permiso antes de modificar cualquier información.
    if (!puedeRegistrar) {
      setError(
        'No tienes autorización para registrar movimientos en el inventario. Solicita este permiso al administrador.',
      )
      return
    }

    if (!materialSeleccionado) {
      setError('Busca y selecciona un material.')
      return
    }

    if (
      !Number.isInteger(Number(cantidad)) ||
      Number(cantidad) <= 0
    ) {
      setError(
        'La cantidad debe ser un número entero mayor a cero.',
      )
      return
    }

    if (!motivo.trim()) {
      setError('Escribe el motivo del movimiento.')
      return
    }

    if (
      tipoMovimiento === 'Cambio de estado' &&
      estadoAnterior === estadoNuevo
    ) {
      setError(
        'El estado anterior y el estado nuevo no pueden ser iguales.',
      )
      return
    }

    if (
      (materialSeleccionado.ejemplares ?? []).length > 0 &&
      modalidad === 'Cantidad'
    ) {
      setError(
        'Este material ya tiene ejemplares individuales. Selecciona la modalidad Mixto para conservarlos.',
      )
      return
    }

    try {
      // Comprobar nuevamente el permiso antes de guardar.
      if (!puedeRegistrar) {
        setError(
          'No tienes autorización para realizar esta operación.',
        )
        return
      }

      const configuracion = obtenerConfiguracionMaterial(
        materialSeleccionado,
      )

      if (configuracion.modalidad !== modalidad) {
        actualizarModalidadInventario(
          materialSeleccionado,
          modalidad,
        )
      }

      const movimiento = registrarMovimientoInventario(
        {
          idMaterial: materialSeleccionado.id,
          tipo: tipoMovimiento,
          cantidad: Number(cantidad),
          estado,
          estadoAnterior:
            tipoMovimiento === 'Cambio de estado'
              ? estadoAnterior
              : undefined,
          estadoNuevo:
            tipoMovimiento === 'Cambio de estado'
              ? estadoNuevo
              : undefined,
          motivo: motivo.trim(),
          responsable: responsable.trim(),
        },
        libros,
      )

      console.log(
        'Movimiento registrado correctamente:',
        movimiento,
      )

      console.log(
        'Historial guardado:',
        localStorage.getItem('biblioteca_movimientos_inventario'),
      )

      onGuardar()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No fue posible registrar el movimiento.',
      )
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#D9D5C9] bg-[#FFFCF6] shadow-xl">

        <div className="flex items-center justify-between border-b border-[#D9D5C9] p-5">
          <div>
            <h2 className="text-xl font-bold text-[#26382E]">
              Registrar movimiento
            </h2>

            <p className="mt-1 text-sm text-[#68766C]">
              Administra las existencias del material bibliográfico.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancelar}
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#68766C] transition hover:bg-[#E9EEE9] hover:text-[#26382E]"
          >
            Cerrar
          </button>
        </div>

        <form onSubmit={guardarMovimiento} className="space-y-5 p-5">

          {!puedeRegistrar && (
            <div className="rounded-lg border border-[#E5C5C1] bg-[#F5E5E2] p-3 text-sm text-[#98483F]">
              No tienes permiso para registrar movimientos en el inventario.
              Solicita autorización al administrador del sistema.
            </div>
          )}

          {/* Buscador de materiales */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[#26382E]">
              Material bibliográfico
            </label>

            {materialSeleccionado ? (
              <div className="rounded-lg border border-[#B8CCBC] bg-[#EAF1EA] p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#26382E]">
                      {materialSeleccionado.titulo}
                    </p>

                    <p className="mt-1 text-xs text-[#68766C]">
                      {materialSeleccionado.tipoMaterial}
                    </p>

                    <p className="mt-1 text-xs text-[#68766C]">
                      Clave: {materialSeleccionado.claveInterna || 'Sin clave'}
                    </p>

                    <p className="mt-1 text-xs text-[#68766C]">
                      ISBN: {materialSeleccionado.isbn || 'No disponible'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={quitarMaterial}
                    className="shrink-0 rounded-lg border border-[#D9D5C9] bg-white px-3 py-2 text-xs font-semibold text-[#526057] hover:bg-[#F5E5E2] hover:text-[#98483F]"
                  >
                    Cambiar
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className="flex items-center rounded-lg border border-[#D9D5C9] bg-white px-3 focus-within:border-[#315F86] focus-within:ring-2 focus-within:ring-[#315F86]/15">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0 text-[#68766C]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>

                  <input
                    type="text"
                    value={busqueda}
                    onChange={event => {
                      setBusqueda(event.target.value)
                      setMostrarResultados(true)
                    }}
                    onFocus={() => setMostrarResultados(true)}
                    placeholder="Buscar por título, autor, ISBN o clave..."
                    className="w-full border-0 bg-transparent px-3 py-3 text-sm text-[#35443A] outline-none"
                  />
                </div>

                {mostrarResultados && busqueda.trim() && (
                  <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-[#D9D5C9] bg-white shadow-lg">
                    {resultados.length > 0 ? (
                      resultados.map(libro => (
                        <button
                          key={libro.id}
                          type="button"
                          onClick={() => seleccionarMaterial(libro)}
                          className="block w-full border-b border-[#ECE8DF] px-3 py-3 text-left transition last:border-b-0 hover:bg-[#EAF1EA]"
                        >
                          <span className="block text-sm font-semibold text-[#26382E]">
                            {libro.titulo}
                          </span>

                          <span className="mt-1 block text-xs text-[#68766C]">
                            {(libro.autores ?? []).join(', ') || 'Autor no registrado'}
                          </span>

                          <span className="mt-1 block text-xs text-[#68766C]">
                            {libro.tipoMaterial} · Clave: {libro.claveInterna || 'Sin clave'}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="p-4 text-center text-sm text-[#68766C]">
                        No se encontraron materiales coincidentes.
                      </p>
                    )}
                  </div>
                )}

                <p className="mt-2 text-xs text-[#68766C]">
                  Escribe para localizar un material dentro del catálogo.
                  Se muestran hasta 10 resultados.
                </p>
              </div>
            )}

            {materialesActivos.length === 0 && (
              <p className="mt-2 text-xs text-[#A2602D]">
                No hay materiales activos registrados en el catálogo.
              </p>
            )}
          </div>

          {/* Modalidad */}
          {materialSeleccionado && (
            <div>
              <label className="mb-1 block text-sm font-medium text-[#26382E]">
                Modalidad de inventario
              </label>

              <select
                value={modalidad}
                onChange={event =>
                  setModalidad(event.target.value as ModalidadInventario)
                }
                className="w-full rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
              >
                <option value="Individual">Individual</option>
                <option value="Cantidad">Por cantidad</option>
                <option value="Mixto">Mixto</option>
              </select>

              <p className="mt-1 text-xs leading-relaxed text-[#68766C]">
                Individual: ejemplares identificados. Cantidad: unidades agrupadas.
                Mixto: combina ambas modalidades.
              </p>

              {(materialSeleccionado.ejemplares ?? []).length > 0 &&
                modalidad === 'Cantidad' && (
                  <p className="mt-2 rounded-lg border border-[#E8D6B5] bg-[#F7EBDD] p-3 text-xs text-[#A2602D]">
                    Este material ya tiene ejemplares individuales.
                    No puedes cambiar a control por cantidad sin regularizarlos.
                    Selecciona Mixto para conservarlos.
                  </p>
                )}
            </div>
          )}

          {/* Tipo de movimiento */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[#26382E]">
              Tipo de movimiento
            </label>

            <select
              value={tipoMovimiento}
              onChange={event =>
                setTipoMovimiento(
                  event.target.value as TipoMovimientoInventario,
                )
              }
              className="w-full rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
            >
              {tiposMovimiento.map(tipo => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </div>

          {/* Estado de las existencias */}
          {tipoMovimiento !== 'Cambio de estado' ? (
            <div>
              <label className="mb-1 block text-sm font-medium text-[#26382E]">
                Estado de las unidades
              </label>

              <select
                value={estado}
                onChange={event =>
                  setEstado(event.target.value as EstadoEjemplar)
                }
                className="w-full rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
              >
                {estados.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#26382E]">
                  Estado anterior
                </label>

                <select
                  value={estadoAnterior}
                  onChange={event =>
                    setEstadoAnterior(event.target.value as EstadoEjemplar)
                  }
                  className="w-full rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
                >
                  {estados.map(item => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#26382E]">
                  Estado nuevo
                </label>

                <select
                  value={estadoNuevo}
                  onChange={event =>
                    setEstadoNuevo(event.target.value as EstadoEjemplar)
                  }
                  className="w-full rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
                >
                  {estados.map(item => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Cantidad */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[#26382E]">
              Cantidad de unidades
            </label>

            <input
              type="number"
              min="1"
              step="1"
              value={cantidad}
              onChange={event => setCantidad(event.target.value)}
              required
              className="w-full rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
            />
          </div>

          {/* Motivo */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[#26382E]">
              Motivo del movimiento
            </label>

            <textarea
              value={motivo}
              onChange={event => setMotivo(event.target.value)}
              rows={3}
              required
              placeholder="Describe por qué se realiza este movimiento..."
              className="w-full resize-none rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none placeholder:text-[#9AA39B] focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
            />
          </div>

          {/* Responsable */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[#26382E]">
              Responsable
            </label>

            <input
              type="text"
              value={responsable}
              onChange={event => setResponsable(event.target.value)}
              placeholder="Nombre del responsable"
              className="w-full rounded-lg border border-[#D9D5C9] bg-white px-3 py-2.5 text-sm text-[#35443A] outline-none placeholder:text-[#9AA39B] focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-[#E5C5C1] bg-[#F5E5E2] p-3 text-sm text-[#98483F]">
              {error}
            </div>
          )}

          {/* Acciones */}
          <div className="flex flex-col-reverse gap-3 border-t border-[#D9D5C9] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancelar}
              className="rounded-lg border border-[#D9D5C9] bg-white px-4 py-2.5 text-sm font-medium text-[#526057] transition hover:border-[#315F86] hover:bg-[#E7EFF6] hover:text-[#315F86]"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={!materialSeleccionado || !puedeRegistrar}
              className="rounded-lg bg-[#315F86] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#274D6D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Guardar movimiento
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
