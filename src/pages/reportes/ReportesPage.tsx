
import { useEffect, useMemo, useState } from 'react'
import {
  FileClock,
  RefreshCw,
  FileBarChart,
} from 'lucide-react'

import type {
  TipoReporte,
  FiltroMovimientoAcceso,
  ResultadoReporte,
} from '../../types/reportes.types'

import {
  generarReporte,
  obtenerResumenReportes,
  exportarReporteExcel,
} from '../../services/reportes.service'

import { useAuth } from '../../context/AuthContext'

import ResumenReportes from './components/ResumenReportes'
import FiltrosReportes from './components/FiltrosReportes'
import ReporteTabla from './components/ReporteTabla'

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function obtenerInicioMes(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')

  return `${anio}-${mes}-01`
}

export default function ReportesPage() {
  const { tienePermiso } = useAuth()

  const puedeVisualizar = tienePermiso('reportes', 'visualizar')

  const [tipo, setTipo] = useState<TipoReporte>('accesos')

  const [filtroMovimiento, setFiltroMovimiento] =
    useState<FiltroMovimientoAcceso>('ingresos')

  const [fechaInicio, setFechaInicio] = useState(obtenerInicioMes)
  const [fechaFin, setFechaFin] = useState(obtenerFechaLocal)
  const [actualizacion, setActualizacion] = useState(0)

  const [filtrosAplicados, setFiltrosAplicados] = useState({
    tipo: 'accesos' as TipoReporte,
    fechaInicio: obtenerInicioMes(),
    fechaFin: obtenerFechaLocal(),
  })

  useEffect(() => {
    if (!puedeVisualizar) return

    const actualizarPrestamos = () => {
      setActualizacion((valor) => valor + 1)
    }

    window.addEventListener(
      'biblioteca:prestamos-actualizados',
      actualizarPrestamos,
    )

    return () => {
      window.removeEventListener(
        'biblioteca:prestamos-actualizados',
        actualizarPrestamos,
      )
    }
  }, [puedeVisualizar])

  const reporte = useMemo<ResultadoReporte>(() => {
    return generarReporte(
      filtrosAplicados.tipo,
      filtrosAplicados.fechaInicio,
      filtrosAplicados.fechaFin,
      filtroMovimiento,
    )
  }, [filtrosAplicados, filtroMovimiento, actualizacion])

  const resumen = useMemo(() => {
    return obtenerResumenReportes(
      filtrosAplicados.fechaInicio,
      filtrosAplicados.fechaFin,
    )
  }, [filtrosAplicados, actualizacion])

  const consultarReporte = () => {
    if (!puedeVisualizar) return

    if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
      return
    }

    setFiltrosAplicados({
      tipo,
      fechaInicio,
      fechaFin,
    })

    setActualizacion((valor) => valor + 1)
  }

  const seleccionarReporte = (nuevoTipo: TipoReporte) => {
    if (!puedeVisualizar) return

    setTipo(nuevoTipo)

    setFiltrosAplicados((actuales) => ({
      ...actuales,
      tipo: nuevoTipo,
    }))

    setActualizacion((valor) => valor + 1)
  }

  const seleccionarMesActual = () => {
    if (!puedeVisualizar) return

    const inicio = obtenerInicioMes()
    const fin = obtenerFechaLocal()

    setFechaInicio(inicio)
    setFechaFin(fin)

    setFiltrosAplicados({
      tipo,
      fechaInicio: inicio,
      fechaFin: fin,
    })

    setActualizacion((valor) => valor + 1)
  }

  const actualizarDatos = () => {
    if (!puedeVisualizar) return

    setActualizacion((valor) => valor + 1)
  }

  const exportar = () => {
    if (!puedeVisualizar) return

    exportarReporteExcel(reporte)
  }

  const rangoInvalido =
    Boolean(fechaInicio && fechaFin && fechaInicio > fechaFin)

  if (!puedeVisualizar) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <FileBarChart size={30} />
          </div>

          <h2 className="text-xl font-bold text-gray-800">
            Acceso no autorizado
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            No cuentas con los permisos necesarios para visualizar los
            reportes del sistema.
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <FileBarChart size={24} />
            </span>

            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Reportes
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Consulta, analiza y exporta la información de la biblioteca.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={actualizarDatos}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <RefreshCw size={18} />
          Actualizar información
        </button>
      </header>

      <FiltrosReportes
        tipo={tipo}
        fechaInicio={fechaInicio}
        fechaFin={fechaFin}
        onTipoChange={setTipo}
        onFechaInicioChange={setFechaInicio}
        onFechaFinChange={setFechaFin}
        onConsultar={consultarReporte}
        onMesActual={seleccionarMesActual}
      />

      {rangoInvalido && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 shadow-sm">
          La fecha inicial no puede ser posterior a la fecha final.
        </p>
      )}

      {filtrosAplicados.tipo === 'accesos' && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Clasificación de movimientos
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Selecciona qué movimientos deseas consultar en el reporte.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setFiltroMovimiento('ingresos')}
              aria-pressed={filtroMovimiento === 'ingresos'}
              className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                filtroMovimiento === 'ingresos'
                  ? 'border-green-700 bg-green-700 text-white shadow-sm'
                  : 'border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50'
              }`}
            >
              Ingresos
            </button>

            <button
              type="button"
              onClick={() => setFiltroMovimiento('salidas')}
              aria-pressed={filtroMovimiento === 'salidas'}
              className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                filtroMovimiento === 'salidas'
                  ? 'border-red-700 bg-red-700 text-white shadow-sm'
                  : 'border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50'
              }`}
            >
              Salidas
            </button>

            <button
              type="button"
              onClick={() => setFiltroMovimiento('ambos')}
              aria-pressed={filtroMovimiento === 'ambos'}
              className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                filtroMovimiento === 'ambos'
                  ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                  : 'border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50'
              }`}
            >
              Ingresos y salidas
            </button>
          </div>
        </section>
      )}

      <ResumenReportes
        resumen={resumen}
        seleccionado={filtrosAplicados.tipo}
        onSeleccionar={seleccionarReporte}
      />

      <div className="flex items-center gap-2 text-sm text-gray-500">
        <FileClock size={17} />
        <span>
          Periodo consultado: {filtrosAplicados.fechaInicio} al{' '}
          {filtrosAplicados.fechaFin}
        </span>
      </div>

      <ReporteTabla
        reporte={reporte}
        onExportar={exportar}
      />
    </div>
  )
}
