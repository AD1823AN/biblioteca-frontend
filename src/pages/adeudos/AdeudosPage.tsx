
import { useMemo, useState } from 'react'

import type { Prestamo } from '../../types/prestamos.types'
import { prestamosMock } from '../../services/mocks/prestamos.mock'

import type {
  AdeudoItem,
  EstadoAdeudo,
  FiltroAdeudo,
} from '../../types/adeudos.types'

import ResumenAdeudos from './components/ResumenAdeudos'
import AlertasTable from './components/AlertasTable'

const CLAVE_PRESTAMOS = 'biblioteca_prestamos'

function leerPrestamos(): Prestamo[] {
  try {
    const guardados = localStorage.getItem(CLAVE_PRESTAMOS)

    if (!guardados) return prestamosMock

    return JSON.parse(guardados) as Prestamo[]
  } catch (error) {
    console.error('Error al leer los préstamos:', error)
    return prestamosMock
  }
}

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function calcularDiasRestantes(fechaLimite: string, hoy: string): number {
  const [anioLimite, mesLimite, diaLimite] = fechaLimite
    .split('-')
    .map(Number)

  const [anioHoy, mesHoy, diaHoy] = hoy.split('-').map(Number)

  const limite = Date.UTC(anioLimite, mesLimite - 1, diaLimite)
  const actual = Date.UTC(anioHoy, mesHoy - 1, diaHoy)

  return Math.round((limite - actual) / 86400000)
}

function clasificarAdeudo(diasRestantes: number): EstadoAdeudo {
  if (diasRestantes < 0) return 'Adeudo'
  if (diasRestantes <= 3) return 'Proximo'

  return 'Estable'
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export default function AdeudosPage() {
  const [prestamos] = useState<Prestamo[]>(leerPrestamos)

  const [filtro, setFiltro] = useState<FiltroAdeudo>('Todos')
  const [busqueda, setBusqueda] = useState('')

  const hoy = obtenerFechaLocal()

  // Solo se consideran préstamos que todavía no han sido devueltos.
  const adeudosCalculados = useMemo<AdeudoItem[]>(() => {
    return prestamos
      .filter(
        (prestamo) =>
          prestamo.estado === 'Prestado' ||
          prestamo.estado === 'Vencido',
      )
      .map((prestamo) => {
        const diasRestantes = calcularDiasRestantes(
          prestamo.fechaDevolucionEsperada,
          hoy,
        )

        return {
          prestamo,
          estado: clasificarAdeudo(diasRestantes),
          diasRestantes,
          diasRetraso: diasRestantes < 0
            ? Math.abs(diasRestantes)
            : 0,
        }
      })
  }, [prestamos, hoy])

  const resumen = useMemo(
    () => ({
      estables: adeudosCalculados.filter(
        (item) => item.estado === 'Estable',
      ).length,

      proximos: adeudosCalculados.filter(
        (item) => item.estado === 'Proximo',
      ).length,

      adeudos: adeudosCalculados.filter(
        (item) => item.estado === 'Adeudo',
      ).length,
    }),
    [adeudosCalculados],
  )

  const adeudosVisibles = useMemo(() => {
    const texto = normalizarTexto(busqueda)

    return adeudosCalculados
      .filter((item) => {
        if (filtro !== 'Todos' && item.estado !== filtro) {
          return false
        }

        if (!texto) return true

        const prestamo = item.prestamo

        const campos = [
          prestamo.usuario.nombreCompleto,
          prestamo.usuario.matricula,
          prestamo.usuario.carreraArea,
          prestamo.tituloMaterial,
          prestamo.codigoEjemplar ?? '',
          String(prestamo.id),
        ]

        return campos.some((campo) =>
          normalizarTexto(campo).includes(texto),
        )
      })
      .sort((a, b) => {
        // Primero los adeudos con mayor retraso.
        if (a.estado === 'Adeudo' && b.estado === 'Adeudo') {
          return b.diasRetraso - a.diasRetraso
        }

        // Después los préstamos más próximos a vencer.
        return a.prestamo.fechaDevolucionEsperada.localeCompare(
          b.prestamo.fechaDevolucionEsperada,
        )
      })
  }, [adeudosCalculados, filtro, busqueda])

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* RESUMEN DE ESTADOS */}
      <ResumenAdeudos
        estables={resumen.estables}
        proximos={resumen.proximos}
        adeudos={resumen.adeudos}
        filtroActivo={filtro}
        onFiltrar={setFiltro}
      />

      {/* INFORMACIÓN DE CLASIFICACIÓN */}
      <section className="rounded-2xl border border-[#D8DED8] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-[#193C2A]">
          Clasificación de alertas
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">

          {/* ESTABLE - VERDE INTENSO */}
          <div className="rounded-xl border border-[#4D9B59] bg-[#75BD7D] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="font-bold text-[#173F25]">
              Estable
            </p>

            <p className="mt-2 text-sm font-medium text-[#214D30]">
              Más de 3 días para la fecha límite.
            </p>
          </div>

          {/* PRÓXIMO - DORADO INTENSO */}
          <div className="rounded-xl border border-[#C69A32] bg-[#E8BD55] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="font-bold text-[#62420A]">
              Se acerca la fecha límite
            </p>

            <p className="mt-2 text-sm font-medium text-[#684710]">
              Entre 0 y 3 días para devolver.
            </p>
          </div>

          {/* ADEUDO - ROJO INTENSO */}
          <div className="rounded-xl border border-[#C76B65] bg-[#E58D79] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="font-bold text-[#682D23]">
              Adeudo
            </p>

            <p className="mt-2 text-sm font-medium text-[#79372D]">
              La fecha límite ya pasó.
            </p>
          </div>

        </div>
      </section>

      {/* BÚSQUEDA */}
      <section className="space-y-4">
        <div>
          <label
            htmlFor="buscarAdeudo"
            className="mb-2 block text-base font-semibold text-[#35413A]"
          >
            Buscar préstamo o responsable
          </label>

          <input
            id="buscarAdeudo"
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Nombre, matrícula, carrera, material o número de préstamo..."
            className="min-h-12 w-full rounded-xl border border-[#C8D8E7] bg-white px-4 py-3 text-base text-[#35413A] outline-none transition placeholder:text-gray-400 focus:border-[#244A70] focus:ring-2 focus:ring-[#244A70]/15"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#193C2A]">
              Detalle de préstamos y alertas
            </h2>

            <p className="mt-1 text-sm text-gray-600">
              Consulta el estado y los días de retraso de cada préstamo.
            </p>
          </div>

          <span className="rounded-lg bg-[#E3EDE4] px-3 py-2 text-sm font-bold text-[#285C38]">
            {adeudosVisibles.length} resultados
          </span>
        </div>

        {/* TABLA */}
        <div className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
          <AlertasTable adeudos={adeudosVisibles} />
        </div>
      </section>
    </div>
  )
}
