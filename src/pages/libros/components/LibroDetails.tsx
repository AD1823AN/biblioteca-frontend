
import { useAuth } from '../../../context/AuthContext'
import type { Libro } from '../../../types/libros.types'

import EjemplaresList from '../components/jemplaresList'
import HistorialPrestamos from './HistorialPrestamos'

interface LibroDetailsProps {
  libro: Libro
  onCerrar: () => void
  onEditar: (libro: Libro) => void
  onDesactivar: (libro: Libro) => void
  onReactivar: (libro: Libro) => void
}

export default function LibroDetails({
  libro,
  onCerrar,
  onEditar,
  onDesactivar,
  onReactivar,
}: LibroDetailsProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeEditar =
    esAdmin || tienePermiso('libros', 'editar')

  function Dato({
    label,
    valor,
  }: {
    label: string
    valor?: string | number
  }) {
    return (
      <div className="rounded-xl border border-[#E9B8C8] bg-[#F6F9FC] p-4 transition hover:border-[#315F86]/30 hover:bg-[#315F86]/5">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {label}
        </p>

        <p className="mt-2 break-words text-sm font-semibold text-gray-800">
          {valor ?? 'No registrado'}
        </p>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-3 backdrop-blur-sm sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-ficha-libro"
        className="max-h-[95vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#D7B6E3] bg-white shadow-2xl"
      >
        {/* ENCABEZADO */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D7B6E3] bg-white p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#315F86]">
              Catálogo bibliográfico
            </p>

            <h2
              id="titulo-ficha-libro"
              className="mt-1 text-xl font-bold text-gray-800"
            >
              Detalles del material
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Consulta la información y disponibilidad del material.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ficha"
            className="rounded-xl p-2 text-gray-500 transition hover:bg-[#315F86]/10 hover:text-[#315F86]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-8 p-5 sm:p-6">
          {/* INFORMACIÓN BIBLIOGRÁFICA */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="border-b border-[#AFC9DF] pb-2 text-base font-semibold text-[#315F86]">
                  Información bibliográfica
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Datos generales del registro.
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
                  libro.estado === 'Activo'
                    ? 'bg-green-50 text-green-700 ring-green-200'
                    : 'bg-gray-100 text-gray-600 ring-gray-200'
                }`}
              >
                {libro.estado}
              </span>
            </div>

            <div className="rounded-2xl border border-[#AFC9DF] bg-[#315F86]/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#315F86]">
                Título del material
              </p>

              <h3 className="mt-2 text-lg font-bold text-gray-900">
                {libro.titulo}
              </h3>

              <p className="mt-2 text-sm text-gray-600">
                {(libro.autores ?? []).join(', ') || 'Sin autores registrados'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Dato label="ID del material" valor={libro.id} />
              <Dato label="Tipo de material" valor={libro.tipoMaterial} />
              <Dato label="Clasificación" valor={libro.clasificacion} />
              <Dato label="Editorial" valor={libro.editorial} />
              <Dato label="Año de publicación" valor={libro.anioPublicacion} />
              <Dato label="ISBN" valor={libro.isbn} />
              <Dato label="Clave interna" valor={libro.claveInterna} />
              <Dato label="Área de conocimiento" valor={libro.areaConocimiento} />
              <Dato label="Pasillo" valor={libro.ubicacion?.pasillo} />
              <Dato label="Estante" valor={libro.ubicacion?.estante} />
              <Dato label="Nivel" valor={libro.ubicacion?.nivel} />

              <Dato
                label="Fecha de registro"
                valor={
                  libro.fechaRegistro
                    ? new Date(libro.fechaRegistro).toLocaleDateString('es-MX')
                    : 'No registrado'
                }
              />
            </div>

            <div className="rounded-xl border border-[#E9C98A] bg-[#F6F9FC] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#315F86]">
                Descripción
              </p>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                {libro.descripcion || 'Sin descripción registrada.'}
              </p>
            </div>

            <p className="text-xs text-gray-400">
              Última actualización:{' '}
              {libro.fechaActualizacion
                ? new Date(libro.fechaActualizacion).toLocaleString('es-MX')
                : 'Sin actualizaciones'}
            </p>
          </section>

          {/* EJEMPLARES */}
          <div className="border-t border-[#AFC9DF] pt-6">
            <EjemplaresList ejemplares={libro.ejemplares ?? []} />
          </div>

          {/* HISTORIAL DE PRÉSTAMOS */}
          <div className="border-t border-[#E9B8C8] pt-6">
            <HistorialPrestamos
              prestamos={libro.historialPrestamos ?? []}
            />
          </div>
        </div>

        {/* ACCIONES */}
        <div className="sticky bottom-0 flex flex-wrap justify-between gap-3 border-t border-[#D7B6E3] bg-white p-5 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
          <div>
            {puedeEditar && (
              <>
                {libro.estado === 'Activo' ? (
                  <button
                    type="button"
                    onClick={() => onDesactivar(libro)}
                    className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    Desactivar material
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReactivar(libro)}
                    className="rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50"
                  >
                    Reactivar material
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {puedeEditar && (
              <button
                type="button"
                onClick={() => onEditar(libro)}
                className="rounded-xl bg-[#315F86] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#274D6D]"
              >
                Editar material
              </button>
            )}

            <button
              type="button"
              onClick={onCerrar}
              className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#315F86]/30 hover:bg-[#315F86]/5 hover:text-[#315F86]"
            >
              Cerrar ficha
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
