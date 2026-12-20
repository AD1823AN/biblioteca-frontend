
import {
  Activity,
  BookOpen,
  ClipboardList,
  RotateCcw,
  Gift,
} from 'lucide-react'

import type {
  ResumenReportes,
  TipoReporte,
} from '../../../types/reportes.types'

interface ResumenReportesProps {
  resumen: ResumenReportes
  onSeleccionar: (tipo: TipoReporte) => void
  seleccionado: TipoReporte
}

const tarjetas = [
  {
    tipo: 'accesos',
    titulo: 'Ingresos y salidas',
    icono: Activity,
    color: 'blue',
  },
  {
    tipo: 'materiales',
    titulo: 'Material registrado',
    icono: BookOpen,
    color: 'purple',
  },
  {
    tipo: 'prestamos',
    titulo: 'Préstamos',
    icono: ClipboardList,
    color: 'amber',
  },
  {
    tipo: 'devoluciones',
    titulo: 'Devoluciones',
    icono: RotateCcw,
    color: 'green',
  },
  {
    tipo: 'donaciones',
    titulo: 'Donaciones',
    icono: Gift,
    color: 'pink',
  },
] as const

const colores = {
  blue: 'border-blue-200 bg-blue-100 text-blue-700',
  purple: 'border-purple-200 bg-purple-100 text-purple-700',
  amber: 'border-amber-200 bg-amber-100 text-amber-700',
  green: 'border-green-200 bg-green-100 text-green-700',
  pink: 'border-pink-200 bg-pink-100 text-pink-700',
}

const estilosTarjeta = {
  blue: {
    normal:
      'border-blue-200 bg-blue-50 shadow-blue-100 hover:border-blue-300 hover:bg-blue-50',
    activo:
      'border-blue-400 bg-blue-100 ring-2 ring-blue-200 shadow-blue-200',
  },
  purple: {
    normal:
      'border-purple-200 bg-purple-50 shadow-purple-100 hover:border-purple-300 hover:bg-purple-50',
    activo:
      'border-purple-400 bg-purple-100 ring-2 ring-purple-200 shadow-purple-200',
  },
  amber: {
    normal:
      'border-amber-200 bg-amber-50 shadow-amber-100 hover:border-amber-300 hover:bg-amber-50',
    activo:
      'border-amber-400 bg-amber-100 ring-2 ring-amber-200 shadow-amber-200',
  },
  green: {
    normal:
      'border-green-200 bg-green-50 shadow-green-100 hover:border-green-300 hover:bg-green-50',
    activo:
      'border-green-400 bg-green-100 ring-2 ring-green-200 shadow-green-200',
  },
  pink: {
    normal:
      'border-pink-200 bg-pink-50 shadow-pink-100 hover:border-pink-300 hover:bg-pink-50',
    activo:
      'border-pink-400 bg-pink-100 ring-2 ring-pink-200 shadow-pink-200',
  },
}

export default function ResumenReportes({
  resumen,
  onSeleccionar,
  seleccionado,
}: ResumenReportesProps) {
  return (
    <section>
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-gray-800">
          Resumen del periodo
        </h2>

        <p className="text-sm text-gray-500">
          Selecciona una tarjeta para consultar sus registros.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {tarjetas.map((tarjeta) => {
          const Icono = tarjeta.icono
          const activo = seleccionado === tarjeta.tipo

          const estilo = estilosTarjeta[tarjeta.color]
          const colorIcono = colores[tarjeta.color]

          return (
            <button
              key={tarjeta.tipo}
              type="button"
              onClick={() => onSeleccionar(tarjeta.tipo)}
              aria-pressed={activo}
              className={`rounded-xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                activo ? estilo.activo : estilo.normal
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium text-gray-700">
                  {tarjeta.titulo}
                </span>

                <span
                  className={`rounded-lg border p-2 shadow-sm ${colorIcono}`}
                >
                  <Icono size={21} />
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-gray-900">
                {resumen[tarjeta.tipo]}
              </p>

              <p className="mt-1 text-xs text-gray-600">
                Registros encontrados
              </p>
            </button>
          )
        })}
      </div>
    </section>
  )
}
