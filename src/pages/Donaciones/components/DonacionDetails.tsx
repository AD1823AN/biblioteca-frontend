
import type { Donacion } from '../../../types/donaciones.types'

interface DonacionDetailsProps {
  donacion: Donacion
  onCerrar: () => void
}

function Campo({
  etiqueta,
  valor,
}: {
  etiqueta: string
  valor: string
}) {
  return (
    <div className="rounded-lg border border-gray-100 bg-white p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {etiqueta}
      </p>
      <p className="mt-1 break-words text-sm text-gray-800">
        {valor.trim() || '—'}
      </p>
    </div>
  )
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-3">
      <h3 className="border-b border-gray-200 pb-2 text-base font-bold text-[#193C2A]">
        {titulo}
      </h3>
      {children}
    </section>
  )
}

export default function DonacionDetails({
  donacion,
  onCerrar,
}: DonacionDetailsProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onCerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalle-donacion"
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#F8F9F6] shadow-2xl"
        onClick={(evento) => evento.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-gray-200 bg-white p-5 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B806F]">
              Expediente administrativo
            </p>
            <h2
              id="titulo-detalle-donacion"
              className="mt-1 text-xl font-bold text-[#193C2A] sm:text-2xl"
            >
              Detalle de donación
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {donacion.nombreLibro}
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar detalle"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
          >
            <span className="text-xl">×</span>
          </button>
        </header>

        <div className="space-y-7 overflow-y-auto p-5 sm:p-6">
          <Seccion titulo="1. Datos generales">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Campo etiqueta="Estado" valor={donacion.estado} />
              <Campo etiqueta="Número" valor={donacion.numero} />
              <Campo etiqueta="Nombre del material" valor={donacion.nombreLibro} />
              <Campo etiqueta="Tipo de material" valor={donacion.tipoMaterial} />
              <Campo etiqueta="Cantidad recibida" valor={String(donacion.cantidadRecibida)} />
              <Campo etiqueta="No. de ejemplar del formato" valor={donacion.numeroEjemplar} />
              <Campo etiqueta="Fecha de registro" valor={donacion.fechaRegistro} />
            </div>
          </Seccion>

          <Seccion titulo="2. Autores">
            {donacion.autores?.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {donacion.autores.map((autor, indice) => (
                  <div
                    key={`${indice}-${autor.nombre}`}
                    className="rounded-lg border border-gray-100 bg-white p-3"
                  >
                    <p className="text-xs font-semibold uppercase text-gray-500">
                      Autor {indice + 1}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {autor.nombre || 'Sin nombre'}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      VC: {autor.vc || '—'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-white p-3 text-sm text-gray-500">
                No se registraron autores.
              </p>
            )}
          </Seccion>

          <Seccion titulo="3. Datos editoriales">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Campo etiqueta="Editorial" valor={donacion.editorial} />
              <Campo etiqueta="Editorial 2" valor={donacion.editorial2} />
              <Campo etiqueta="Año" valor={donacion.anio} />
              <Campo etiqueta="Edición" valor={donacion.edicion} />
              <Campo etiqueta="Reimpresión" valor={donacion.reimpresion} />
              <Campo etiqueta="Año de reimpresión" valor={donacion.anioReimpresion} />
              <Campo etiqueta="Páginas" valor={donacion.paginas} />
              <Campo etiqueta="ISBN" valor={donacion.isbn} />
              <Campo etiqueta="Clave" valor={donacion.clave} />
              <Campo etiqueta="Idioma" valor={donacion.idioma} />
            </div>
          </Seccion>

          <Seccion titulo="4. Datos del donante">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Campo etiqueta="Carrera del donante" valor={donacion.carreraDonante} />
              <Campo etiqueta="Donación / adquisición" valor={donacion.donacionAdquisicion} />
              <Campo etiqueta="No. cuenta 1" valor={donacion.numeroCuenta1} />
              <Campo etiqueta="Alumno / persona física 1" valor={donacion.alumnoPersona1} />
              <Campo etiqueta="No. cuenta 2" valor={donacion.numeroCuenta2} />
              <Campo etiqueta="Alumno / persona física 2" valor={donacion.alumnoPersona2} />
            </div>
          </Seccion>

          <Seccion titulo="5. Información administrativa">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Campo etiqueta="Fecha de formato" valor={donacion.fechaFormato} />
              <Campo etiqueta="Fecha de ingreso" valor={donacion.fechaIngreso} />
              <Campo etiqueta="Periodo" valor={donacion.periodo} />
              <Campo etiqueta="Folio de comprobación 1" valor={donacion.folioComprobacion1} />
              <Campo etiqueta="Folio de comprobación 2" valor={donacion.folioComprobacion2} />
            </div>
          </Seccion>

          <Seccion titulo="6. Clasificación y ubicación">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Campo etiqueta="Asignación / área" valor={donacion.asignacionArea} />
              <Campo etiqueta="Subárea" valor={donacion.subarea} />
              <Campo etiqueta="Letra / pasillo" valor={donacion.letraPasillo} />
              <Campo etiqueta="Anaquel" valor={donacion.anaquel} />
              <Campo etiqueta="Bandeja" valor={donacion.bandeja} />
              <Campo etiqueta="Right / Left" valor={donacion.rightLeft} />
            </div>
          </Seccion>

          <Seccion titulo="7. Descripción">
            <Campo
              etiqueta="Descripción del material"
              valor={donacion.descripcion}
            />
          </Seccion>

          <Seccion titulo="8. Ejemplares generados">
            <div className="flex flex-wrap gap-2">
              {donacion.codigosEjemplares?.length ? (
                donacion.codigosEjemplares.map((codigo) => (
                  <span
                    key={codigo}
                    className="rounded-lg border border-green-200 bg-white px-3 py-2 text-sm font-semibold text-green-800"
                  >
                    {codigo}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-500">
                  No hay códigos de ejemplares registrados.
                </p>
              )}
            </div>
          </Seccion>
        </div>

        <footer className="flex justify-end border-t border-gray-200 bg-white p-4 sm:px-6">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg bg-[#193C2A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102D20]"
          >
            Cerrar expediente
          </button>
        </footer>
      </div>
    </div>
  )
}
