
import type { Prestamo } from '../../../types/prestamos.types'

interface PrestamoDetailsProps {
  prestamo: Prestamo | null
  onCerrar: () => void
}

export default function PrestamoDetails({
  prestamo,
  onCerrar,
}: PrestamoDetailsProps) {
  if (!prestamo) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">
            Detalles del préstamo
          </h2>
          <button
            type="button"
            onClick={onCerrar}
            className="text-2xl text-gray-500 hover:text-gray-800"
          >
            ×
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Usuario</p>
            <p className="font-medium">{prestamo.usuario.nombreCompleto}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Matrícula</p>
            <p className="font-medium">{prestamo.usuario.matricula}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Tipo de usuario</p>
            <p className="font-medium">{prestamo.usuario.tipoUsuario}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Género</p>
            <p className="font-medium">{prestamo.usuario.genero}</p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-gray-500">Carrera / Área</p>
            <p className="font-medium">{prestamo.usuario.carreraArea}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Material</p>
            <p className="font-medium">{prestamo.tituloMaterial}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Código de ejemplar</p>
            <p className="font-medium">{prestamo.codigoEjemplar}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Fecha de préstamo</p>
            <p className="font-medium">{prestamo.fechaPrestamo}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Devolución esperada</p>
            <p className="font-medium">{prestamo.fechaDevolucionEsperada}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Devolución real</p>
            <p className="font-medium">
              {prestamo.fechaDevolucionReal ?? 'Pendiente'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Tipo de préstamo</p>
            <p className="font-medium">{prestamo.tipoPrestamo}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Estado físico</p>
            <p className="font-medium">{prestamo.estadoFisicoMaterial}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Estado del préstamo</p>
            <p className="font-medium">{prestamo.estado}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Responsable</p>
            <p className="font-medium">
              {prestamo.responsable.nombreCompleto}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-gray-500">Observaciones</p>
            <p className="font-medium">
              {prestamo.observaciones || 'Sin observaciones'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg bg-gray-800 px-5 py-2 text-white hover:bg-gray-700"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
