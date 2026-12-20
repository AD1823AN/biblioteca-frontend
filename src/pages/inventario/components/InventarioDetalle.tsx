import { useState } from 'react'

import type {
  Libro,
  Ejemplar,
  EstadoEjemplar,
} from '../../../types/libros.types'

import type {
  ModalidadInventario,
  ExistenciasPorEstado,
} from '../../../types/inventario.types'

import {
  obtenerInventarioMaterial,
  obtenerConfiguracionMaterial,
} from '../../../services/inventario.service'

import { useAuth } from '../../../context/AuthContext'

interface Props {
  libro: Libro
  onCerrar: () => void
  onGuardar: (
    libro: Libro,
    modalidad: ModalidadInventario,
    existencias: ExistenciasPorEstado,
  ) => void
}

const estadosEjemplar: EstadoEjemplar[] = [
  'Disponible',
  'Prestado',
  'En reparación',
  'Extraviado',
  'Dado de baja',
]

const estadosExistencias: (keyof ExistenciasPorEstado)[] = [
  'Disponible',
  'Prestado',
  'En reparación',
  'Extraviado',
  'Dado de baja',
]

const existenciasIniciales = (): ExistenciasPorEstado => ({
  Disponible: 0,
  Prestado: 0,
  'En reparación': 0,
  Extraviado: 0,
  'Dado de baja': 0,
})

function obtenerExistenciasIniciales(
  libro: Libro,
): ExistenciasPorEstado {
  return {
    ...existenciasIniciales(),
    ...obtenerConfiguracionMaterial(libro).existencias,
  }
}

export default function InventarioDetalle({
  libro,
  onCerrar,
  onGuardar,
}: Props) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeEditar =
    esAdmin || tienePermiso('inventario', 'editar')

  const inventario = obtenerInventarioMaterial(libro)

  const [editando, setEditando] = useState(false)

  const [modalidad, setModalidad] = useState<ModalidadInventario>(
    inventario.modalidad,
  )

  const [existencias, setExistencias] = useState<ExistenciasPorEstado>(
    () => obtenerExistenciasIniciales(libro),
  )

  const [ejemplares, setEjemplares] = useState<Ejemplar[]>(() =>
    libro.ejemplares.map((ejemplar) => ({
      ...ejemplar,
      ubicacion: { ...ejemplar.ubicacion },
    })),
  )

  const [error, setError] = useState('')

  // Si se pierde el permiso, se cancela la edición.
  const mostrandoEdicion = editando && puedeEditar

  const resumenEstados = [
    {
      clave: 'Disponible' as const,
      nombre: 'Disponibles',
      individuales: inventario.individuales.Disponible,
      cantidades: inventario.cantidades.Disponible,
    },
    {
      clave: 'Prestado' as const,
      nombre: 'Prestados',
      individuales: inventario.individuales.Prestado,
      cantidades: inventario.cantidades.Prestado,
    },
    {
      clave: 'En reparación' as const,
      nombre: 'En reparación',
      individuales: inventario.individuales['En reparación'],
      cantidades: inventario.cantidades['En reparación'],
    },
    {
      clave: 'Extraviado' as const,
      nombre: 'Extraviados',
      individuales: inventario.individuales.Extraviado,
      cantidades: inventario.cantidades.Extraviado,
    },
    {
      clave: 'Dado de baja' as const,
      nombre: 'Dados de baja',
      individuales: inventario.individuales['Dado de baja'],
      cantidades: inventario.cantidades['Dado de baja'],
    },
  ]

  function iniciarEdicion() {
    if (!puedeEditar) {
      setError('No tienes permiso para editar el inventario.')
      return
    }

    const configuracion = obtenerConfiguracionMaterial(libro)

    setModalidad(configuracion.modalidad)

    setExistencias({
      ...existenciasIniciales(),
      ...configuracion.existencias,
    })

    setEjemplares(
      libro.ejemplares.map((ejemplar) => ({
        ...ejemplar,
        ubicacion: { ...ejemplar.ubicacion },
      })),
    )

    setError('')
    setEditando(true)
  }

  function cambiarExistencia(
    estado: keyof ExistenciasPorEstado,
    valor: string,
  ) {
    if (!puedeEditar) return

    const numero = Number(valor)

    setExistencias((actuales) => ({
      ...actuales,
      [estado]: valor === '' ? 0 : numero,
    }))
  }

  function cambiarEjemplar(
    id: number,
    campo: 'codigo' | 'estado',
    valor: string,
  ) {
    if (!puedeEditar) return

    setEjemplares((actuales) =>
      actuales.map((ejemplar) => {
        if (ejemplar.id !== id) return ejemplar

        if (campo === 'estado' && ejemplar.estado === 'Prestado') {
          return ejemplar
        }

        if (campo === 'codigo') {
          return {
            ...ejemplar,
            codigo: valor,
          }
        }

        return {
          ...ejemplar,
          estado: valor as EstadoEjemplar,
        }
      }),
    )
  }

  function cambiarUbicacion(
    id: number,
    campo: 'pasillo' | 'estante' | 'nivel',
    valor: string,
  ) {
    if (!puedeEditar) return

    setEjemplares((actuales) =>
      actuales.map((ejemplar) =>
        ejemplar.id === id
          ? {
              ...ejemplar,
              ubicacion: {
                ...ejemplar.ubicacion,
                [campo]: valor,
              },
            }
          : ejemplar,
      ),
    )
  }

  function cancelarEdicion() {
    setModalidad(inventario.modalidad)
    setExistencias(obtenerExistenciasIniciales(libro))

    setEjemplares(
      libro.ejemplares.map((ejemplar) => ({
        ...ejemplar,
        ubicacion: { ...ejemplar.ubicacion },
      })),
    )

    setError('')
    setEditando(false)
  }

  function guardarCambios() {
    if (!puedeEditar) {
      setEditando(false)
      setError('No tienes permiso para guardar cambios en el inventario.')
      return
    }

    setError('')

    // Validar cantidades.
    for (const estado of estadosExistencias) {
      const cantidad = existencias[estado]

      if (
        !Number.isInteger(cantidad) ||
        cantidad < 0 ||
        !Number.isFinite(cantidad)
      ) {
        setError(
          `La cantidad de "${estado}" debe ser un número entero igual o mayor a cero.`,
        )
        return
      }
    }

    // Validar modalidad Individual.
    if (
      modalidad === 'Individual' &&
      Object.values(existencias).some((cantidad) => cantidad > 0)
    ) {
      setError(
        'La modalidad Individual no permite existencias registradas por cantidad. Coloca todas las cantidades en cero.',
      )
      return
    }

    // Validar modalidad Cantidad.
    if (modalidad === 'Cantidad' && ejemplares.length > 0) {
      setError(
        'No puedes seleccionar la modalidad Cantidad mientras existan ejemplares individuales registrados.',
      )
      return
    }

    // Validar códigos vacíos.
    if (ejemplares.some((ejemplar) => !ejemplar.codigo.trim())) {
      setError('Todos los ejemplares deben tener un código.')
      return
    }

    // Validar códigos duplicados.
    const codigos = ejemplares.map((ejemplar) =>
      ejemplar.codigo.trim().toLowerCase(),
    )

    if (new Set(codigos).size !== codigos.length) {
      setError('No puede haber dos ejemplares con el mismo código.')
      return
    }

    const libroActualizado: Libro = {
      ...libro,
      ejemplares: ejemplares.map((ejemplar) => ({
        ...ejemplar,
        codigo: ejemplar.codigo.trim(),
        ubicacion: { ...ejemplar.ubicacion },
      })),
    }

    onGuardar(
      libroActualizado,
      modalidad,
      existencias,
    )

    setEditando(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26382E]/55 p-3">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#D2C4AD] bg-[#FFFCF6] shadow-2xl">

        {/* Encabezado */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#D2C4AD] bg-[#F5EFE3] p-5">
          <div>
            <h2 className="text-xl font-bold text-[#26382E]">
              Detalle del inventario
            </h2>

            <p className="mt-1 text-sm text-[#68766C]">
              Información y existencias del material.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg border border-[#D2C4AD] bg-[#FFFCF6] px-3 py-2 text-sm font-medium text-[#526258] transition hover:bg-[#EAE3D5]"
          >
            Cerrar
          </button>
        </div>

        <div className="space-y-6 p-5">

          {/* Mensaje de error */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Información general */}
          <section>
            <h3 className="mb-3 font-semibold text-[#285B43]">
              Información del material
            </h3>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#D8CDB9] bg-[#F5EFE3] p-4 md:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#68766C]">Título</p>
                <p className="font-semibold text-[#26382E]">
                  {libro.titulo}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#68766C]">
                  Tipo de material
                </p>
                <p className="font-semibold text-[#26382E]">
                  {libro.tipoMaterial}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#68766C]">
                  Clave interna
                </p>
                <p className="font-semibold text-[#26382E]">
                  {libro.claveInterna || 'Sin clave'}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#68766C]">
                  Editorial
                </p>
                <p className="font-semibold text-[#26382E]">
                  {libro.editorial || 'Sin editorial'}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#68766C]">
                  Modalidad de inventario
                </p>

                {mostrandoEdicion ? (
                  <select
                    value={modalidad}
                    onChange={(evento) =>
                      setModalidad(
                        evento.target.value as ModalidadInventario,
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#D2C4AD] bg-white px-3 py-2 text-sm text-[#26382E] outline-none focus:border-[#315F86]"
                  >
                    <option value="Individual">Individual</option>
                    <option value="Cantidad">Cantidad</option>
                    <option value="Mixto">Mixto</option>
                  </select>
                ) : (
                  <p className="font-semibold text-[#26382E]">
                    {inventario.modalidad}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-[#68766C]">
                  Estado del material
                </p>
                <p className="font-semibold text-[#26382E]">
                  {libro.estado}
                </p>
              </div>
            </div>
          </section>

          {/* Resumen de existencias */}
          <section>
            <h3 className="mb-3 font-semibold text-[#285B43]">
              Resumen de existencias
            </h3>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="rounded-xl border border-[#D2C4AD] bg-[#F5EFE3] p-4">
                <p className="text-xs font-medium text-[#68766C]">Total</p>
                <p className="mt-1 text-2xl font-bold text-[#315F80]">
                  {inventario.totalExistencias}
                </p>
              </div>

              <div className="rounded-xl border border-[#B9D4BF] bg-[#EDF4E9] p-4">
                <p className="text-xs font-medium text-[#39734F]">
                  Disponibles
                </p>
                <p className="mt-1 text-2xl font-bold text-[#285B43]">
                  {inventario.disponibles}
                </p>
              </div>

              <div className="rounded-xl border border-[#E5D5A8] bg-[#F8F0DC] p-4">
                <p className="text-xs font-medium text-[#94702E]">
                  Prestados
                </p>
                <p className="mt-1 text-2xl font-bold text-[#87651F]">
                  {inventario.prestados}
                </p>
              </div>

              <div className="rounded-xl border border-[#E6C8A9] bg-[#F8EDE0] p-4">
                <p className="text-xs font-medium text-[#A66A35]">
                  En reparación
                </p>
                <p className="mt-1 text-2xl font-bold text-[#965A29]">
                  {inventario.enReparacion}
                </p>
              </div>
            </div>
          </section>

          {/* Distribución de existencias */}
          <section>
            <h3 className="mb-3 font-semibold text-[#285B43]">
              Distribución de existencias
            </h3>

            <div className="overflow-x-auto rounded-xl border border-[#D2C4AD]">
              <table className="w-full text-sm">
                <thead className="bg-[#F5EFE3]">
                  <tr>
                    <th className="px-4 py-3 text-left">Estado</th>
                    <th className="px-4 py-3 text-center">Individuales</th>
                    <th className="px-4 py-3 text-center">Por cantidad</th>
                    <th className="px-4 py-3 text-center">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {resumenEstados.map((estado) => {
                    const clave = estado.clave

                    return (
                      <tr
                        key={estado.nombre}
                        className="border-t border-[#E5DDCE]"
                      >
                        <td className="px-4 py-3 font-medium text-[#34483A]">
                          {estado.nombre}
                        </td>

                        <td className="px-4 py-3 text-center text-[#526258]">
                          {estado.individuales}
                        </td>

                        <td className="px-4 py-3 text-center text-[#526258]">
                          {mostrandoEdicion ? (
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={existencias[clave]}
                              disabled={modalidad === 'Individual'}
                              onChange={(evento) =>
                                cambiarExistencia(
                                  clave,
                                  evento.target.value,
                                )
                              }
                              className="w-24 rounded-lg border border-[#D2C4AD] bg-white px-2 py-1 text-center outline-none focus:border-[#315F86] disabled:bg-gray-100"
                            />
                          ) : (
                            estado.cantidades
                          )}
                        </td>

                        <td className="px-4 py-3 text-center font-bold text-[#315F80]">
                          {estado.individuales +
                            (mostrandoEdicion
                              ? existencias[clave]
                              : estado.cantidades)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Ejemplares individuales */}
          <section>
            <h3 className="mb-3 font-semibold text-[#285B43]">
              Ejemplares individuales
            </h3>

            {ejemplares.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#D2C4AD] bg-[#F5EFE3] p-5 text-center text-sm text-[#68766C]">
                Este material no tiene ejemplares individuales registrados.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#D2C4AD]">
                <table className="w-full text-sm">
                  <thead className="bg-[#F5EFE3]">
                    <tr>
                      <th className="px-4 py-3 text-left">Código</th>
                      <th className="px-4 py-3 text-left">Estado</th>
                      <th className="px-4 py-3 text-left">Pasillo</th>
                      <th className="px-4 py-3 text-left">Estante</th>
                      <th className="px-4 py-3 text-left">Nivel</th>
                    </tr>
                  </thead>

                  <tbody>
                    {ejemplares.map((ejemplar) => (
                      <tr
                        key={ejemplar.id}
                        className="border-t border-[#E5DDCE]"
                      >
                        <td className="px-4 py-3">
                          {mostrandoEdicion ? (
                            <input
                              type="text"
                              value={ejemplar.codigo}
                              onChange={(evento) =>
                                cambiarEjemplar(
                                  ejemplar.id,
                                  'codigo',
                                  evento.target.value,
                                )
                              }
                              className="w-32 rounded-lg border border-[#D2C4AD] bg-white px-2 py-1 outline-none focus:border-[#315F86]"
                            />
                          ) : (
                            <span className="font-medium text-[#26382E]">
                              {ejemplar.codigo}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {mostrandoEdicion ? (
                            <select
                              value={ejemplar.estado}
                              disabled={ejemplar.estado === 'Prestado'}
                              onChange={(evento) =>
                                cambiarEjemplar(
                                  ejemplar.id,
                                  'estado',
                                  evento.target.value,
                                )
                              }
                              className="rounded-lg border border-[#D2C4AD] bg-white px-2 py-1 outline-none focus:border-[#315F86] disabled:bg-gray-100"
                            >
                              {estadosEjemplar.map((estado) => (
                                <option key={estado} value={estado}>
                                  {estado}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-[#526258]">
                              {ejemplar.estado}
                            </span>
                          )}
                        </td>

                        {(
                          ['pasillo', 'estante', 'nivel'] as const
                        ).map((campo) => (
                          <td key={campo} className="px-4 py-3">
                            {mostrandoEdicion ? (
                              <input
                                type="text"
                                value={ejemplar.ubicacion[campo] || ''}
                                onChange={(evento) =>
                                  cambiarUbicacion(
                                    ejemplar.id,
                                    campo,
                                    evento.target.value,
                                  )
                                }
                                className="w-24 rounded-lg border border-[#D2C4AD] bg-white px-2 py-1 outline-none focus:border-[#315F86]"
                              />
                            ) : (
                              <span className="text-[#526258]">
                                {ejemplar.ubicacion[campo] || '—'}
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Pie */}
        <div className="flex flex-wrap justify-end gap-3 border-t border-[#D2C4AD] bg-[#F5EFE3] p-4">
          {mostrandoEdicion ? (
            <>
              <button
                type="button"
                onClick={cancelarEdicion}
                className="rounded-lg border border-[#D2C4AD] bg-[#FFFCF6] px-5 py-2.5 text-sm font-medium text-[#526258] transition hover:bg-[#EAE3D5]"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={guardarCambios}
                className="rounded-lg bg-[#285B43] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1F4935]"
              >
                Guardar cambios
              </button>
            </>
          ) : (
            <>
              {puedeEditar && (
                <button
                  type="button"
                  onClick={iniciarEdicion}
                  className="rounded-lg bg-[#315F86] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#274D6D]"
                >
                  Editar material
                </button>
              )}

              <button
                type="button"
                onClick={onCerrar}
                className="rounded-lg border border-[#D2C4AD] bg-[#FFFCF6] px-5 py-2.5 text-sm font-medium text-[#526258] transition hover:bg-[#EAE3D5]"
              >
                Cerrar detalle
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}