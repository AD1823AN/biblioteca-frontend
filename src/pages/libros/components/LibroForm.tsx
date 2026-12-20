
import { useState } from 'react'
import type { FormEvent } from 'react'

import { useAuth } from '../../../context/AuthContext'

import type {
  Libro,
  TipoMaterial,
  Ejemplar,
  EstadoEjemplar,
} from '../../../types/libros.types'

export type DatosLibro = Omit<
  Libro,
  'id' | 'fechaRegistro' | 'fechaActualizacion'
>

interface LibroFormProps {
  libroInicial?: Libro
  onSubmit: (datos: DatosLibro) => void
  onCancel: () => void
}

const tiposMaterial: TipoMaterial[] = [
  'Libro',
  'Revista',
  'CD',
  'Enciclopedia',
  'Tesis',
  'Informe de residencias',
  'Manual',
  'Otro',
]

const estadosEjemplar: EstadoEjemplar[] = [
  'Disponible',
  'Prestado',
  'En reparación',
  'Extraviado',
  'Dado de baja',
]

interface DatosEjemplar {
  codigo: string
  estado: EstadoEjemplar
  ubicacion: {
    pasillo: string
    estante: string
    nivel: string
  }
}

export default function LibroForm({
  libroInicial,
  onSubmit,
  onCancel,
}: LibroFormProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeGuardar =
    esAdmin ||
    tienePermiso('libros', libroInicial ? 'editar' : 'registrar')

  const [titulo, setTitulo] = useState(libroInicial?.titulo ?? '')

  const [autores, setAutores] = useState<string[]>(
    libroInicial?.autores?.length ? libroInicial.autores : [''],
  )

  const [tipoMaterial, setTipoMaterial] = useState<TipoMaterial>(
    libroInicial?.tipoMaterial ?? 'Libro',
  )

  const [clasificacion, setClasificacion] = useState(
    libroInicial?.clasificacion ?? '',
  )

  const [editorial, setEditorial] = useState(
    libroInicial?.editorial ?? '',
  )

  const [anioPublicacion, setAnioPublicacion] = useState(
    libroInicial?.anioPublicacion?.toString() ?? '',
  )

  const [isbn, setIsbn] = useState(libroInicial?.isbn ?? '')

  const [descripcion, setDescripcion] = useState(
    libroInicial?.descripcion ?? '',
  )

  const [claveInterna, setClaveInterna] = useState(
    libroInicial?.claveInterna ?? '',
  )

  const [areaConocimiento, setAreaConocimiento] = useState(
    libroInicial?.areaConocimiento ?? '',
  )

  const [pasillo, setPasillo] = useState(
    libroInicial?.ubicacion?.pasillo ?? '',
  )

  const [estante, setEstante] = useState(
    libroInicial?.ubicacion?.estante ?? '',
  )

  const [nivel, setNivel] = useState(
    libroInicial?.ubicacion?.nivel ?? '',
  )

  // INDICAR SI EL MATERIAL TIENE EJEMPLARES
  const [tieneEjemplares, setTieneEjemplares] = useState(
    libroInicial ? (libroInicial.ejemplares?.length ?? 0) > 0 : true,
  )

  // EJEMPLARES EXISTENTES O UNO NUEVO
  const [ejemplares, setEjemplares] = useState<DatosEjemplar[]>(() => {
    if (libroInicial?.ejemplares?.length) {
      return libroInicial.ejemplares.map((ejemplar) => ({
        codigo: ejemplar.codigo,
        estado: ejemplar.estado,
        ubicacion: { ...ejemplar.ubicacion },
      }))
    }

    return [
      {
        codigo: '',
        estado: 'Disponible',
        ubicacion: {
          pasillo: libroInicial?.ubicacion?.pasillo ?? '',
          estante: libroInicial?.ubicacion?.estante ?? '',
          nivel: libroInicial?.ubicacion?.nivel ?? '',
        },
      },
    ]
  })

  const [error, setError] = useState('')

  // CAMBIAR SI TIENE EJEMPLARES
  function cambiarTieneEjemplares(valor: boolean) {
    setTieneEjemplares(valor)
    setError('')

    if (valor && ejemplares.length === 0) {
      setEjemplares([
        {
          codigo: '',
          estado: 'Disponible',
          ubicacion: {
            pasillo,
            estante,
            nivel,
          },
        },
      ])
    }
  }

  // AUTORES
  function actualizarAutor(indice: number, valor: string) {
    setAutores((actuales) =>
      actuales.map((autor, i) => (i === indice ? valor : autor)),
    )
  }

  function agregarAutor() {
    setAutores((actuales) => [...actuales, ''])
  }

  function eliminarAutor(indice: number) {
    setAutores((actuales) =>
      actuales.length > 1
        ? actuales.filter((_, i) => i !== indice)
        : [''],
    )
  }

  // EJEMPLARES
  function agregarEjemplar() {
    setEjemplares((actuales) => [
      ...actuales,
      {
        codigo: '',
        estado: 'Disponible',
        ubicacion: {
          pasillo,
          estante,
          nivel,
        },
      },
    ])
  }

  function eliminarEjemplar(indice: number) {
    setEjemplares((actuales) =>
      actuales.filter((_, i) => i !== indice),
    )
  }

  function actualizarEjemplar(
    indice: number,
    campo: keyof DatosEjemplar,
    valor: string,
  ) {
    setEjemplares((actuales) =>
      actuales.map((ejemplar, i) =>
        i === indice
          ? {
              ...ejemplar,
              [campo]: valor,
            }
          : ejemplar,
      ),
    )
  }

  function actualizarUbicacionEjemplar(
    indice: number,
    campo: 'pasillo' | 'estante' | 'nivel',
    valor: string,
  ) {
    setEjemplares((actuales) =>
      actuales.map((ejemplar, i) =>
        i === indice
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

  // ENVIAR FORMULARIO
  function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    // VALIDAR PERMISOS ANTES DE ENVIAR
    if (!puedeGuardar) {
      setError(
        libroInicial
          ? 'No tienes permiso para editar materiales.'
          : 'No tienes permiso para registrar materiales.',
      )
      return
    }

    const autoresValidos = autores
      .map((autor) => autor.trim())
      .filter(Boolean)

    const anio = Number(anioPublicacion)
    const anioActual = new Date().getFullYear()

    if (!titulo.trim()) {
      setError('El título es obligatorio.')
      return
    }

    if (autoresValidos.length === 0) {
      setError('Registra al menos un autor.')
      return
    }

    if (!editorial.trim()) {
      setError('La editorial es obligatoria.')
      return
    }

    if (
      !anioPublicacion ||
      !Number.isInteger(anio) ||
      anio < 1 ||
      anio > anioActual
    ) {
      setError('Ingresa un año de publicación válido.')
      return
    }

    if (!claveInterna.trim()) {
      setError('La clave interna es obligatoria.')
      return
    }

    if (!areaConocimiento.trim()) {
      setError('El área de conocimiento es obligatoria.')
      return
    }

    // VALIDAR UBICACIÓN GENERAL SOLO SI TIENE EJEMPLARES
    if (
      tieneEjemplares &&
      (!pasillo.trim() || !estante.trim() || !nivel.trim())
    ) {
      setError('Completa el pasillo, estante y nivel de ubicación.')
      return
    }

    let ejemplaresGuardados: Ejemplar[] = []

    // VALIDAR Y GUARDAR EJEMPLARES SOLAMENTE SI CORRESPONDE
    if (tieneEjemplares) {
      if (ejemplares.length === 0) {
        setError('Agrega al menos un ejemplar físico.')
        return
      }

      const ejemplaresValidos = ejemplares.map((ejemplar) => ({
        ...ejemplar,
        codigo: ejemplar.codigo.trim(),
        ubicacion: {
          pasillo: ejemplar.ubicacion.pasillo.trim(),
          estante: ejemplar.ubicacion.estante.trim(),
          nivel: ejemplar.ubicacion.nivel.trim(),
        },
      }))

      if (ejemplaresValidos.some((ejemplar) => !ejemplar.codigo)) {
        setError('Todos los ejemplares deben tener un código.')
        return
      }

      const codigos = ejemplaresValidos.map((ejemplar) =>
        ejemplar.codigo.toLowerCase(),
      )

      if (new Set(codigos).size !== codigos.length) {
        setError('No puedes repetir el código de un ejemplar.')
        return
      }

      if (
        ejemplaresValidos.some(
          (ejemplar) =>
            !ejemplar.ubicacion.pasillo ||
            !ejemplar.ubicacion.estante ||
            !ejemplar.ubicacion.nivel,
        )
      ) {
        setError('Completa la ubicación física de todos los ejemplares.')
        return
      }

      // CONSERVAR ID Y FECHA DE LOS EJEMPLARES EXISTENTES
      ejemplaresGuardados = ejemplaresValidos.map(
        (ejemplar, indice) => {
          const ejemplarAnterior = libroInicial?.ejemplares?.find(
            (item) =>
              item.codigo.toLowerCase() ===
              ejemplar.codigo.toLowerCase(),
          )

          return {
            ...ejemplar,
            id: ejemplarAnterior?.id ?? Date.now() + indice,
            fechaRegistro:
              ejemplarAnterior?.fechaRegistro ?? new Date().toISOString(),
          }
        },
      )
    }

    onSubmit({
      titulo: titulo.trim(),
      autores: autoresValidos,
      tipoMaterial,
      clasificacion: clasificacion.trim(),
      editorial: editorial.trim(),
      anioPublicacion: anio,
      isbn: isbn.trim(),
      descripcion: descripcion.trim(),
      claveInterna: claveInterna.trim(),
      areaConocimiento: areaConocimiento.trim(),
      ubicacion: {
        pasillo: pasillo.trim(),
        estante: estante.trim(),
        nivel: nivel.trim(),
      },
      ejemplares: ejemplaresGuardados,
      estado: libroInicial?.estado ?? 'Activo',
      historialPrestamos: libroInicial?.historialPrestamos ?? [],
    })
  }

  const claseInput =
    'w-full rounded-lg border border-[#C8D8E7] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/15'

  const claseLabel = 'mb-1.5 block text-sm font-medium text-gray-700'

  return (
    <form onSubmit={manejarEnvio} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!puedeGuardar && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          No tienes autorización para guardar cambios en este formulario.
        </div>
      )}

      {/* INFORMACIÓN BIBLIOGRÁFICA */}
      <section className="space-y-4 rounded-xl border border-[#AFC9DF] p-4 sm:p-5">
        <h3 className="border-b border-[#AFC9DF] pb-3 text-base font-semibold text-[#315F86]">
          Información bibliográfica
        </h3>

        <div>
          <label className={claseLabel}>Título *</label>
          <input
            className={claseInput}
            value={titulo}
            onChange={(event) => setTitulo(event.target.value)}
            placeholder="Título del material"
            required
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              Autor o autores *
            </label>

            <button
              type="button"
              onClick={agregarAutor}
              className="text-sm font-semibold text-[#315F86] transition hover:text-[#274D6D]"
            >
              + Agregar autor
            </button>
          </div>

          <div className="space-y-2">
            {autores.map((autor, indice) => (
              <div key={indice} className="flex gap-2">
                <input
                  className={claseInput}
                  value={autor}
                  onChange={(event) =>
                    actualizarAutor(indice, event.target.value)
                  }
                  placeholder={`Nombre del autor ${indice + 1}`}
                />

                <button
                  type="button"
                  onClick={() => eliminarAutor(indice)}
                  disabled={autores.length === 1}
                  className="rounded-lg border border-gray-200 px-3 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={claseLabel}>Tipo de material *</label>
            <select
              className={claseInput}
              value={tipoMaterial}
              onChange={(event) =>
                setTipoMaterial(event.target.value as TipoMaterial)
              }
            >
              {tiposMaterial.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={claseLabel}>Clasificación</label>
            <input
              className={claseInput}
              value={clasificacion}
              onChange={(event) => setClasificacion(event.target.value)}
              placeholder="Ej. Literatura, 500, Ciencias"
            />
          </div>

          <div>
            <label className={claseLabel}>Editorial *</label>
            <input
              className={claseInput}
              value={editorial}
              onChange={(event) => setEditorial(event.target.value)}
              placeholder="Nombre de la editorial"
              required
            />
          </div>

          <div>
            <label className={claseLabel}>Año de publicación *</label>
            <input
              type="number"
              min="1"
              max={new Date().getFullYear()}
              className={claseInput}
              value={anioPublicacion}
              onChange={(event) => setAnioPublicacion(event.target.value)}
              placeholder="Ej. 2024"
              required
            />
          </div>

          <div>
            <label className={claseLabel}>ISBN</label>
            <input
              className={claseInput}
              value={isbn}
              onChange={(event) => setIsbn(event.target.value)}
              placeholder="ISBN, si corresponde"
            />
          </div>

          <div>
            <label className={claseLabel}>Clave interna *</label>
            <input
              className={claseInput}
              value={claveInterna}
              onChange={(event) => setClaveInterna(event.target.value)}
              placeholder="Clave asignada por la encargada"
              required
            />
          </div>
        </div>

        <div>
          <label className={claseLabel}>Descripción</label>
          <textarea
            className={claseInput}
            rows={3}
            value={descripcion}
            onChange={(event) => setDescripcion(event.target.value)}
            placeholder="Descripción general del material"
          />
        </div>

        <div>
          <label className={claseLabel}>Área de conocimiento *</label>
          <input
            className={claseInput}
            value={areaConocimiento}
            onChange={(event) => setAreaConocimiento(event.target.value)}
            placeholder="Ej. Ingeniería, Ciencias, Literatura"
            required
          />
        </div>
      </section>

      {/* UBICACIÓN GENERAL */}
      <section className="space-y-4 rounded-xl border border-[#E9C98A] p-4 sm:p-5">
        <h3 className="border-b border-[#E9C98A] pb-3 text-base font-semibold text-[#315F86]">
          Ubicación física de referencia
        </h3>

        <p className="text-sm text-gray-500">
          Esta ubicación se utiliza como referencia para los ejemplares.
          Si el material todavía no tiene ejemplares, puedes dejarla vacía.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={claseLabel}>
              Pasillo {tieneEjemplares && '*'}
            </label>
            <input
              className={claseInput}
              value={pasillo}
              onChange={(event) => setPasillo(event.target.value)}
              placeholder="Ej. 2"
              required={tieneEjemplares}
            />
          </div>

          <div>
            <label className={claseLabel}>
              Estante {tieneEjemplares && '*'}
            </label>
            <input
              className={claseInput}
              value={estante}
              onChange={(event) => setEstante(event.target.value)}
              placeholder="Ej. 3"
              required={tieneEjemplares}
            />
          </div>

          <div>
            <label className={claseLabel}>
              Nivel de estante {tieneEjemplares && '*'}
            </label>
            <input
              className={claseInput}
              value={nivel}
              onChange={(event) => setNivel(event.target.value)}
              placeholder="Ej. 2"
              required={tieneEjemplares}
            />
          </div>
        </div>
      </section>

      {/* OPCIÓN DE EJEMPLARES */}
      <section className="space-y-4 rounded-xl border border-[#D7B6E3] p-4 sm:p-5">
        <div>
          <h3 className="border-b border-[#D7B6E3] pb-3 text-base font-semibold text-[#315F86]">
            Ejemplares físicos
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Puedes registrar la ficha bibliográfica aunque todavía no
            tengas ejemplares físicos del material.
          </p>
        </div>

        <div>
          <p className={claseLabel}>
            ¿Este material tiene ejemplares físicos?
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#AFC9DF] px-4 py-3">
              <input
                type="radio"
                name="tieneEjemplares"
                checked={tieneEjemplares}
                onChange={() => cambiarTieneEjemplares(true)}
                className="h-4 w-4 accent-[#315F86]"
              />
              <span className="text-sm font-medium text-gray-700">
                Sí, tiene ejemplares
              </span>
            </label>

            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E9B8C8] px-4 py-3">
              <input
                type="radio"
                name="tieneEjemplares"
                checked={!tieneEjemplares}
                onChange={() => cambiarTieneEjemplares(false)}
                className="h-4 w-4 accent-[#315F86]"
              />
              <span className="text-sm font-medium text-gray-700">
                No tiene ejemplares
              </span>
            </label>
          </div>
        </div>

        {!tieneEjemplares && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            Este material se guardará en el catálogo sin ejemplares físicos.
            Podrás agregar ejemplares posteriormente al editarlo.
          </div>
        )}

        {tieneEjemplares && (
          <>
            <div className="flex flex-col justify-between gap-3 border-b border-[#D7B6E3] pb-3 sm:flex-row sm:items-center">
              <div>
                <h4 className="font-semibold text-gray-800">
                  Registro de ejemplares
                </h4>
                <p className="mt-1 text-sm text-gray-500">
                  Registra cada copia física de este material.
                </p>
              </div>

              <span className="w-fit rounded-full bg-[#315F86]/10 px-3 py-1 text-sm font-semibold text-[#315F86]">
                {ejemplares.length}{' '}
                {ejemplares.length === 1 ? 'ejemplar' : 'ejemplares'}
              </span>
            </div>

            {ejemplares.map((ejemplar, indice) => (
              <div
                key={indice}
                className="space-y-4 rounded-xl border border-[#E9B8C8] bg-gray-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-800">
                      Ejemplar {String(indice + 1).padStart(3, '0')}
                    </h4>
                    <p className="text-xs text-gray-500">
                      Datos individuales de esta copia.
                    </p>
                  </div>

                  {ejemplares.length > 1 && (
                    <button
                      type="button"
                      onClick={() => eliminarEjemplar(indice)}
                      className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-100"
                    >
                      Eliminar
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={claseLabel}>
                      Código del ejemplar *
                    </label>
                    <input
                      className={claseInput}
                      value={ejemplar.codigo}
                      onChange={(event) =>
                        actualizarEjemplar(
                          indice,
                          'codigo',
                          event.target.value,
                        )
                      }
                      placeholder="Ej. LIB-001"
                      required
                    />
                  </div>

                  <div>
                    <label className={claseLabel}>Estado *</label>
                    <select
                      className={claseInput}
                      value={ejemplar.estado}
                      onChange={(event) =>
                        actualizarEjemplar(
                          indice,
                          'estado',
                          event.target.value,
                        )
                      }
                    >
                      {estadosEjemplar.map((estado) => (
                        <option key={estado} value={estado}>
                          {estado}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700">
                    Ubicación de este ejemplar
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className={claseLabel}>Pasillo *</label>
                      <input
                        className={claseInput}
                        value={ejemplar.ubicacion.pasillo}
                        onChange={(event) =>
                          actualizarUbicacionEjemplar(
                            indice,
                            'pasillo',
                            event.target.value,
                          )
                        }
                        placeholder="Ej. 2"
                        required
                      />
                    </div>

                    <div>
                      <label className={claseLabel}>Estante *</label>
                      <input
                        className={claseInput}
                        value={ejemplar.ubicacion.estante}
                        onChange={(event) =>
                          actualizarUbicacionEjemplar(
                            indice,
                            'estante',
                            event.target.value,
                          )
                        }
                        placeholder="Ej. 3"
                        required
                      />
                    </div>

                    <div>
                      <label className={claseLabel}>Nivel *</label>
                      <input
                        className={claseInput}
                        value={ejemplar.ubicacion.nivel}
                        onChange={(event) =>
                          actualizarUbicacionEjemplar(
                            indice,
                            'nivel',
                            event.target.value,
                          )
                        }
                        placeholder="Ej. 2"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={agregarEjemplar}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#315F86]/30 px-4 py-3 text-sm font-semibold text-[#315F86] transition hover:border-[#315F86] hover:bg-[#315F86]/5"
            >
              <span className="text-lg">+</span>
              Agregar otro ejemplar
            </button>
          </>
        )}
      </section>

      {/* BOTONES */}
      <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#E9B8C8] pt-4 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={!puedeGuardar}
          className="rounded-lg bg-[#315F86] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#274D6D] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {libroInicial ? 'Guardar cambios' : 'Registrar material'}
        </button>
      </div>
    </form>
  )
}
