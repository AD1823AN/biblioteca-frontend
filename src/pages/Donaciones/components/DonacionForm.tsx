
import { useState } from 'react'
import type { FormEvent } from 'react'

import type {
  AutorDonacion,
  DatosDonacion,
} from '../../../types/donaciones.types'

import type { TipoMaterial } from '../../../types/libros.types'

import { useAuth } from '../../../context/AuthContext'

interface DonacionFormProps {
  onGuardar: (datos: DatosDonacion) => void
  onCancelar: () => void
  initialData?: DatosDonacion
  modoEdicion?: boolean
}

type CampoTexto = Exclude<
  keyof DatosDonacion,
  'cantidadRecibida' | 'tipoMaterial' | 'autores'
>

const campos: { nombre: CampoTexto; etiqueta: string }[] = [
  { nombre: 'estado', etiqueta: 'ESTADO (UNICO-MANTENIMIENTO)' },
  { nombre: 'numero', etiqueta: 'Nº' },
  { nombre: 'nombreLibro', etiqueta: 'NOMBRE DEL LIBRO' },
  { nombre: 'editorial', etiqueta: 'EDITORIAL' },
  { nombre: 'editorial2', etiqueta: 'EDITORIAL2' },
  { nombre: 'anio', etiqueta: 'AÑO' },
  { nombre: 'edicion', etiqueta: 'EDICIÓN' },
  { nombre: 'reimpresion', etiqueta: 'REIMPRESION' },
  { nombre: 'anioReimpresion', etiqueta: 'AÑO-REIMPRESION' },
  { nombre: 'paginas', etiqueta: 'PAGINAS' },
  { nombre: 'numeroEjemplar', etiqueta: 'No. DE EJEMPLAR' },
  { nombre: 'isbn', etiqueta: 'ISBN' },
  { nombre: 'clave', etiqueta: 'CLAVE' },
  { nombre: 'asignacionArea', etiqueta: 'ASIGNACION/AREA' },
  { nombre: 'subarea', etiqueta: 'SUBAREA' },
  { nombre: 'carreraDonante', etiqueta: 'CARRERA DONANTE' },
  { nombre: 'donacionAdquisicion', etiqueta: 'DONACION/ADQUISICION' },
  { nombre: 'numeroCuenta1', etiqueta: 'No. CUENTA 1' },
  { nombre: 'alumnoPersona1', etiqueta: 'ALUMNO (A) /PERSONA FISICA 1' },
  { nombre: 'numeroCuenta2', etiqueta: 'No. CUENTA 2' },
  { nombre: 'alumnoPersona2', etiqueta: 'ALUMNO (A) /PERSONA FISICA 2' },
  { nombre: 'fechaFormato', etiqueta: 'FECHA FORMATO' },
  { nombre: 'fechaIngreso', etiqueta: 'FECHA INGRESO' },
  { nombre: 'periodo', etiqueta: 'PERIODO (MES-AÑO)' },
  { nombre: 'folioComprobacion1', etiqueta: 'FOLIO DE COMPROBACION 1' },
  { nombre: 'folioComprobacion2', etiqueta: 'FOLIO DE COMPROBACION 2' },
  { nombre: 'idioma', etiqueta: 'IDIOMA (INGLES-ESPAÑOL)' },
  { nombre: 'descripcion', etiqueta: 'DESCRIPCION' },
  { nombre: 'letraPasillo', etiqueta: 'LETRA/PASILLO' },
  { nombre: 'anaquel', etiqueta: 'ANAQUEL' },
  { nombre: 'bandeja', etiqueta: 'BANDEJA' },
  { nombre: 'rightLeft', etiqueta: 'RIGHT-LEFT' },
]

const valoresIniciales: DatosDonacion = {
  estado: 'Único',
  numero: '',
  nombreLibro: '',
  autores: [],
  editorial: '',
  editorial2: '',
  anio: '',
  edicion: '',
  reimpresion: '',
  anioReimpresion: '',
  paginas: '',
  numeroEjemplar: '',
  isbn: '',
  clave: '',
  asignacionArea: '',
  subarea: '',
  carreraDonante: '',
  donacionAdquisicion: 'Donación',
  numeroCuenta1: '',
  alumnoPersona1: '',
  numeroCuenta2: '',
  alumnoPersona2: '',
  fechaFormato: '',
  fechaIngreso: '',
  periodo: '',
  folioComprobacion1: '',
  folioComprobacion2: '',
  idioma: '',
  descripcion: '',
  letraPasillo: '',
  anaquel: '',
  bandeja: '',
  rightLeft: '',
  cantidadRecibida: 1,
  tipoMaterial: 'Libro',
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

export default function DonacionForm({
  onGuardar,
  onCancelar,
  initialData,
  modoEdicion = false,
}: DonacionFormProps) {
  const [datos, setDatos] = useState<DatosDonacion>(() => ({
    ...valoresIniciales,
    ...initialData,
    autores: initialData?.autores ?? [],
  }))

  const [error, setError] = useState('')

  const { esAdmin, tienePermiso } = useAuth()

  const puedeGuardar =
    esAdmin ||
    tienePermiso(
      'donaciones',
      modoEdicion ? 'editar' : 'registrar',
    )

  function actualizarCampo(campo: CampoTexto, valor: string) {
    setDatos((actuales) => ({
      ...actuales,
      [campo]: valor,
    }))
  }

  function agregarAutor() {
    setDatos((actuales) => ({
      ...actuales,
      autores: [
        ...actuales.autores,
        { nombre: '', vc: '' },
      ],
    }))
  }

  function actualizarAutor(
    indice: number,
    campo: keyof AutorDonacion,
    valor: string,
  ) {
    setDatos((actuales) => ({
      ...actuales,
      autores: actuales.autores.map((autor, posicion) =>
        posicion === indice
          ? { ...autor, [campo]: valor }
          : autor,
      ),
    }))
  }

  function eliminarAutor(indice: number) {
    setDatos((actuales) => ({
      ...actuales,
      autores: actuales.autores.filter(
        (_, posicion) => posicion !== indice,
      ),
    }))
  }

  function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError('')

    if (!puedeGuardar) {
      setError(
        modoEdicion
          ? 'No tienes autorización para editar donaciones. Solicita el permiso al administrador.'
          : 'No tienes autorización para registrar donaciones. Solicita el permiso al administrador.',
      )
      return
    }

    if (!datos.nombreLibro.trim()) {
      setError('Escribe el nombre del material.')
      return
    }

    if (!datos.clave.trim() && !datos.isbn.trim()) {
      setError('Ingresa el ISBN o la clave del material.')
      return
    }

    if (
      !Number.isInteger(datos.cantidadRecibida) ||
      datos.cantidadRecibida < 1
    ) {
      setError('La cantidad recibida debe ser al menos 1.')
      return
    }

    const autoresValidos = datos.autores.filter(
      (autor) => autor.nombre.trim() !== '',
    )

    try {
      onGuardar({
        ...datos,
        autores: autoresValidos,
      })
    } catch (errorFormulario) {
      setError(
        errorFormulario instanceof Error
          ? errorFormulario.message
          : 'No fue posible guardar la donación.',
      )
    }
  }

  return (
    <form
      onSubmit={enviarFormulario}
      className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7"
    >
      <div>
        <h2 className="text-xl font-bold text-[#193C2A]">
          {modoEdicion ? 'Actualizar donación' : 'Registrar donación'}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {modoEdicion
            ? 'Corrige los datos del expediente y guarda los cambios.'
            : 'Captura los datos del formato original y la cantidad de ejemplares recibidos.'}
        </p>
      </div>

      {!puedeGuardar && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          No tienes permiso para {modoEdicion ? 'editar' : 'registrar'} donaciones.
          Solicita autorización al administrador.
        </div>
      )}

      <section className="rounded-xl bg-[#F4F7F2] p-4">
        <h3 className="mb-3 font-bold text-[#193C2A]">
          1. Datos generales
        </h3>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              Tipo de material
            </label>

            <select
              value={datos.tipoMaterial}
              onChange={(evento) =>
                setDatos((actuales) => ({
                  ...actuales,
                  tipoMaterial: evento.target.value as TipoMaterial,
                }))
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
            >
              {tiposMaterial.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              Cantidad recibida
            </label>

            <input
              type="number"
              min="1"
              step="1"
              value={datos.cantidadRecibida}
              disabled={modoEdicion}
              onChange={(evento) =>
                setDatos((actuales) => ({
                  ...actuales,
                  cantidadRecibida: Number(evento.target.value),
                }))
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#193C2A] disabled:cursor-not-allowed disabled:bg-gray-100"
              required
            />

            <p className="mt-1 text-xs text-gray-500">
              {modoEdicion
                ? 'La cantidad está protegida para conservar los ejemplares registrados.'
                : 'Se generará un código individual por cada ejemplar.'}
            </p>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-bold text-[#193C2A]">
          2. Identificación de la donación
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          {campos
            .filter((campo) =>
              ['estado', 'numero'].includes(campo.nombre),
            )
            .map((campo) => (
              <div key={campo.nombre}>
                <label
                  htmlFor={campo.nombre}
                  className="mb-1 block text-xs font-semibold text-gray-700"
                >
                  {campo.etiqueta}
                </label>

                {campo.nombre === 'estado' ? (
                  <select
                    id={campo.nombre}
                    value={datos.estado}
                    onChange={(evento) =>
                      actualizarCampo(campo.nombre, evento.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
                  >
                    <option value="Único">Único</option>
                    <option value="Mantenimiento">Mantenimiento</option>
                  </select>
                ) : (
                  <input
                    id={campo.nombre}
                    type="text"
                    value={datos[campo.nombre]}
                    onChange={(evento) =>
                      actualizarCampo(campo.nombre, evento.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
                  />
                )}
              </div>
            ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-bold text-[#193C2A]">
          3. Nombre del material
        </h3>

        <label
          htmlFor="nombreLibro"
          className="mb-1 block text-xs font-semibold text-gray-700"
        >
          NOMBRE DEL LIBRO O MATERIAL
        </label>

        <input
          id="nombreLibro"
          type="text"
          value={datos.nombreLibro}
          onChange={(evento) =>
            actualizarCampo('nombreLibro', evento.target.value)
          }
          placeholder="Escribe el nombre del material"
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
          required
        />
      </section>

      <section className="rounded-xl border-2 border-[#193C2A]/20 p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-[#193C2A]">
              4. Autores
            </h3>
            <p className="text-sm text-gray-500">
              Agrega todos los autores y su VC correspondiente.
            </p>
          </div>

          <button
            type="button"
            onClick={agregarAutor}
            className="rounded-lg bg-[#193C2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102D20]"
          >
            + Agregar autor
          </button>
        </div>

        {datos.autores.length > 0 ? (
          <div className="mt-4 space-y-3">
            {datos.autores.map((autor, indice) => (
              <div
                key={indice}
                className="grid gap-3 rounded-lg bg-[#F8F9F6] p-3 sm:grid-cols-[1fr_1fr_auto]"
              >
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">
                    Nombre del autor {indice + 1}
                  </label>

                  <input
                    type="text"
                    value={autor.nombre}
                    onChange={(evento) =>
                      actualizarAutor(indice, 'nombre', evento.target.value)
                    }
                    placeholder="Nombre completo"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">
                    VC del autor
                  </label>

                  <input
                    type="text"
                    value={autor.vc}
                    onChange={(evento) =>
                      actualizarAutor(indice, 'vc', evento.target.value)
                    }
                    placeholder="VC"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => eliminarAutor(indice)}
                    className="w-full rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:w-auto"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
            Todavía no agregas autores. Puedes registrar el material sin autores.
          </p>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-base font-bold text-[#193C2A]">
          5. Datos bibliográficos y administrativos
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {campos
            .filter(
              (campo) =>
                !['estado', 'numero', 'nombreLibro'].includes(campo.nombre),
            )
            .map((campo) => (
              <div
                key={campo.nombre}
                className={
                  campo.nombre === 'descripcion'
                    ? 'sm:col-span-2 xl:col-span-3'
                    : ''
                }
              >
                <label
                  htmlFor={campo.nombre}
                  className="mb-1 block text-xs font-semibold text-gray-700"
                >
                  {campo.etiqueta}
                </label>

                {campo.nombre === 'descripcion' ? (
                  <textarea
                    id={campo.nombre}
                    value={datos[campo.nombre]}
                    onChange={(evento) =>
                      actualizarCampo(campo.nombre, evento.target.value)
                    }
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
                  />
                ) : (
                  <input
                    id={campo.nombre}
                    type={
                      campo.nombre === 'fechaFormato' ||
                      campo.nombre === 'fechaIngreso'
                        ? 'date'
                        : 'text'
                    }
                    value={datos[campo.nombre]}
                    onChange={(evento) =>
                      actualizarCampo(campo.nombre, evento.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#193C2A]"
                  />
                )}
              </div>
            ))}
        </div>
      </section>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Importante:</strong> el campo «No. DE EJEMPLAR» conserva
        el número del formato original. La cantidad recibida se captura
        por separado y cada ejemplar tendrá un código interno nuevo.
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={!puedeGuardar}
          title={
            !puedeGuardar
              ? 'No tienes permiso para realizar esta operación.'
              : undefined
          }
          className="rounded-lg bg-[#193C2A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102D20] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {modoEdicion ? 'Guardar cambios' : 'Registrar donación'}
        </button>
      </div>
    </form>
  )
}
