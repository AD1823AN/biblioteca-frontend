
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

import type { Prestamo } from '../../../types/prestamos.types'

import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

interface ReportePrestamosProps {
  prestamos: Prestamo[]
}

interface RegistroResumen {
  nombre: string
  total: number
}

interface DatosReporte {
  prestamos: Prestamo[]
  totalPrestamos: number
  prestamosInternos: number
  prestamosExternos: number
  prestamosSinClasificar: number
  porCarrera: RegistroResumen[]
  porGenero: RegistroResumen[]
  porModalidad: RegistroResumen[]
}

type FiltroFecha =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todo'
  | 'personalizado'

// --------------------------------------------------
// FUNCIONES GENERALES
// --------------------------------------------------

function contarPor(
  prestamos: Prestamo[],
  obtenerNombre: (prestamo: Prestamo) => string,
): RegistroResumen[] {
  const conteo = new Map<string, number>()

  prestamos.forEach((prestamo) => {
    const nombre =
      obtenerNombre(prestamo)?.trim() || 'No especificado'

    conteo.set(nombre, (conteo.get(nombre) ?? 0) + 1)
  })

  return Array.from(conteo, ([nombre, total]) => ({
    nombre,
    total,
  })).sort(
    (a, b) =>
      b.total - a.total ||
      a.nombre.localeCompare(b.nombre, 'es'),
  )
}

function calcularPorcentaje(
  total: number,
  general: number,
): string {
  if (general === 0) return '0%'

  return `${((total / general) * 100).toFixed(1)}%`
}

function obtenerFechaActual(): string {
  const fecha = new Date()

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    String(fecha.getDate()).padStart(2, '0'),
  ].join('-')
}

// Convierte fechas ISO o dd/mm/yyyy a formato YYYY-MM-DD.
function normalizarFecha(fecha?: string): string {
  if (!fecha) return ''

  const valor = fecha.trim()

  if (!valor) return ''

  // Formato dd/mm/yyyy
  if (valor.includes('/')) {
    const partes = valor.split('/')

    if (partes.length === 3) {
      const [dia, mes, anio] = partes

      return `${anio.padStart(4, '20')}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
    }
  }

  // Formato ISO: YYYY-MM-DD o YYYY-MM-DDTHH:mm:ss
  if (/^\d{4}-\d{2}-\d{2}/.test(valor)) {
    return valor.slice(0, 10)
  }

  return ''
}

function formatearFecha(fecha?: string): string {
  if (!fecha) return 'No registrada'

  const fechaNormalizada = normalizarFecha(fecha)

  if (!fechaNormalizada) return fecha

  const [anio, mes, dia] = fechaNormalizada.split('-')

  return `${dia}/${mes}/${anio}`
}

function obtenerNombreArchivo(): string {
  return `reporte-prestamos-${obtenerFechaActual()}`
}

function crearFilasResumen(
  registros: RegistroResumen[],
  totalGeneral: number,
): (string | number)[][] {
  return registros.map((registro) => [
    registro.nombre,
    registro.total,
    calcularPorcentaje(registro.total, totalGeneral),
  ])
}

function obtenerInicioSemana(): string {
  const fecha = new Date()
  const diaSemana = fecha.getDay()
  const diferencia = diaSemana === 0 ? 6 : diaSemana - 1

  fecha.setDate(fecha.getDate() - diferencia)

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    String(fecha.getDate()).padStart(2, '0'),
  ].join('-')
}

function obtenerInicioMes(): string {
  const fecha = new Date()

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    '01',
  ].join('-')
}

// --------------------------------------------------
// DATOS DEL DETALLE
// --------------------------------------------------

function obtenerDetallePrestamo(prestamo: Prestamo) {
  return {
    ID: prestamo.id,
    Matrícula: prestamo.usuario?.matricula ?? '',
    Usuario: prestamo.usuario?.nombreCompleto ?? '',
    Género: prestamo.usuario?.genero ?? '',
    'Tipo de usuario': prestamo.usuario?.tipoUsuario ?? '',
    'Carrera o área': prestamo.usuario?.carreraArea ?? '',
    Material: prestamo.tituloMaterial,
    'Código de ejemplar':
      prestamo.codigoEjemplar ?? 'Sin ejemplar',
    'Fecha de préstamo': formatearFecha(prestamo.fechaPrestamo),
    'Fecha de devolución esperada': formatearFecha(
      prestamo.fechaDevolucionEsperada,
    ),
    'Fecha de devolución real': formatearFecha(
      prestamo.fechaDevolucionReal,
    ),
    Modalidad: prestamo.tipoPrestamo,
    Responsable: prestamo.responsable?.nombreCompleto ?? '',
    Estado: prestamo.estado,
    Observaciones: prestamo.observaciones ?? '',
  }
}

// --------------------------------------------------
// EXPORTAR EXCEL
// --------------------------------------------------

function exportarExcel(datos: DatosReporte) {
  const {
    prestamos,
    totalPrestamos,
    prestamosInternos,
    prestamosExternos,
    prestamosSinClasificar,
    porCarrera,
    porGenero,
    porModalidad,
  } = datos

  const libro = XLSX.utils.book_new()

  const filasResumen: (string | number)[][] = [
    ['TECNOLOGICO DE ESTUDIOS SUPERIORES DE JILOTEPEC'],
    ['BIBLIOTECA TESJI'],
    ['REPORTE GENERAL DE PRESTAMOS'],
    ['Fecha de generación', formatearFecha(obtenerFechaActual())],
    [],
    ['INDICADORES GENERALES'],
    ['Concepto', 'Cantidad', 'Porcentaje'],
    ['Total de préstamos', totalPrestamos, '100%'],
    [
      'Préstamos internos',
      prestamosInternos,
      calcularPorcentaje(prestamosInternos, totalPrestamos),
    ],
    [
      'Préstamos externos',
      prestamosExternos,
      calcularPorcentaje(prestamosExternos, totalPrestamos),
    ],
    [
      'Sin clasificar',
      prestamosSinClasificar,
      calcularPorcentaje(prestamosSinClasificar, totalPrestamos),
    ],
    [],
    ['PRÉSTAMOS POR CARRERA O ÁREA'],
    ['Carrera o área', 'Préstamos', 'Porcentaje'],
    ...crearFilasResumen(porCarrera, totalPrestamos),
    [],
    ['PRÉSTAMOS POR GÉNERO'],
    ['Género', 'Préstamos', 'Porcentaje'],
    ...crearFilasResumen(porGenero, totalPrestamos),
    [],
    ['PRÉSTAMOS POR MODALIDAD'],
    ['Modalidad', 'Préstamos', 'Porcentaje'],
    ...crearFilasResumen(porModalidad, totalPrestamos),
  ]

  const hojaResumen = XLSX.utils.aoa_to_sheet(filasResumen)

  hojaResumen['!cols'] = [
    { wch: 40 },
    { wch: 18 },
    { wch: 18 },
  ]

  XLSX.utils.book_append_sheet(
    libro,
    hojaResumen,
    'Resumen general',
  )

  const detalle = prestamos.map(obtenerDetallePrestamo)
  const hojaDetalle = XLSX.utils.json_to_sheet(detalle)

  hojaDetalle['!cols'] = [
    { wch: 14 },
    { wch: 18 },
    { wch: 32 },
    { wch: 16 },
    { wch: 20 },
    { wch: 28 },
    { wch: 35 },
    { wch: 22 },
    { wch: 20 },
    { wch: 25 },
    { wch: 22 },
    { wch: 25 },
    { wch: 30 },
    { wch: 16 },
    { wch: 35 },
  ]

  XLSX.utils.book_append_sheet(
    libro,
    hojaDetalle,
    'Detalle de préstamos',
  )

  XLSX.writeFile(
    libro,
    `${obtenerNombreArchivo()}.xlsx`,
  )
}

// --------------------------------------------------
// EXPORTAR CSV
// --------------------------------------------------

function exportarCSV(prestamos: Prestamo[]) {
  const encabezados = [
    'ID',
    'Matricula',
    'Usuario',
    'Genero',
    'Tipo de usuario',
    'Carrera o area',
    'Material',
    'Codigo de ejemplar',
    'Fecha de prestamo',
    'Fecha de devolucion esperada',
    'Fecha de devolucion real',
    'Modalidad',
    'Responsable',
    'Estado',
    'Observaciones',
  ]

  const filas = prestamos.map((prestamo) => [
    prestamo.id,
    prestamo.usuario?.matricula ?? '',
    prestamo.usuario?.nombreCompleto ?? '',
    prestamo.usuario?.genero ?? '',
    prestamo.usuario?.tipoUsuario ?? '',
    prestamo.usuario?.carreraArea ?? '',
    prestamo.tituloMaterial,
    prestamo.codigoEjemplar ?? 'Sin ejemplar',
    formatearFecha(prestamo.fechaPrestamo),
    formatearFecha(prestamo.fechaDevolucionEsperada),
    formatearFecha(prestamo.fechaDevolucionReal),
    prestamo.tipoPrestamo,
    prestamo.responsable?.nombreCompleto ?? '',
    prestamo.estado,
    prestamo.observaciones ?? '',
  ])

  const contenido = [encabezados, ...filas]
    .map((fila) =>
      fila
        .map((valor) => {
          const texto = String(valor ?? '').replace(/"/g, '""')
          return `"${texto}"`
        })
        .join(','),
    )
    .join('\r\n')

  const archivo = new Blob(
    ['\uFEFF', contenido],
    { type: 'text/csv;charset=utf-8;' },
  )

  const url = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')

  enlace.href = url
  enlace.download = `${obtenerNombreArchivo()}.csv`

  document.body.appendChild(enlace)
  enlace.click()
  document.body.removeChild(enlace)

  URL.revokeObjectURL(url)
}

// --------------------------------------------------
// EXPORTAR PDF
// --------------------------------------------------

function exportarPDF(datos: DatosReporte) {
  const {
    prestamos,
    totalPrestamos,
    prestamosInternos,
    prestamosExternos,
    prestamosSinClasificar,
    porCarrera,
    porGenero,
    porModalidad,
  } = datos

  const documento = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  })

  const anchoPagina = documento.internal.pageSize.getWidth()

  documento.setFont('helvetica', 'bold')
  documento.setFontSize(15)

  documento.text(
    'TECNOLOGICO DE ESTUDIOS SUPERIORES DE JILOTEPEC',
    anchoPagina / 2,
    15,
    { align: 'center' },
  )

  documento.setFontSize(13)

  documento.text(
    'BIBLIOTECA TESJI',
    anchoPagina / 2,
    23,
    { align: 'center' },
  )

  documento.setFontSize(11)

  documento.text(
    'REPORTE GENERAL DE PRESTAMOS',
    anchoPagina / 2,
    30,
    { align: 'center' },
  )

  documento.setFont('helvetica', 'normal')
  documento.setFontSize(9)

  documento.text(
    `Fecha de generacion: ${formatearFecha(obtenerFechaActual())}`,
    14,
    38,
  )

  autoTable(documento, {
    startY: 43,
    head: [['Indicador', 'Cantidad', 'Porcentaje']],
    body: [
      ['Total de préstamos', totalPrestamos, '100%'],
      [
        'Préstamos internos',
        prestamosInternos,
        calcularPorcentaje(prestamosInternos, totalPrestamos),
      ],
      [
        'Préstamos externos',
        prestamosExternos,
        calcularPorcentaje(prestamosExternos, totalPrestamos),
      ],
      [
        'Sin clasificar',
        prestamosSinClasificar,
        calcularPorcentaje(prestamosSinClasificar, totalPrestamos),
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [23, 63, 50],
    },
    styles: {
      fontSize: 9,
    },
  })

  const obtenerUltimaPosicion = () => {
    const tabla = documento as typeof documento & {
      lastAutoTable?: { finalY: number }
    }

    return (tabla.lastAutoTable?.finalY ?? 60) + 8
  }

  autoTable(documento, {
    startY: obtenerUltimaPosicion(),
    head: [['Carrera o área', 'Préstamos', 'Porcentaje']],
    body: crearFilasResumen(porCarrera, totalPrestamos),
    theme: 'grid',
    headStyles: {
      fillColor: [23, 63, 50],
    },
    styles: {
      fontSize: 8,
    },
  })

  autoTable(documento, {
    startY: obtenerUltimaPosicion(),
    head: [['Género', 'Préstamos', 'Porcentaje']],
    body: crearFilasResumen(porGenero, totalPrestamos),
    theme: 'grid',
    headStyles: {
      fillColor: [23, 63, 50],
    },
    styles: {
      fontSize: 8,
    },
  })

  autoTable(documento, {
    startY: obtenerUltimaPosicion(),
    head: [['Modalidad', 'Préstamos', 'Porcentaje']],
    body: crearFilasResumen(porModalidad, totalPrestamos),
    theme: 'grid',
    headStyles: {
      fillColor: [23, 63, 50],
    },
    styles: {
      fontSize: 8,
    },
  })

  documento.addPage('a4', 'landscape')

  documento.setFont('helvetica', 'bold')
  documento.setFontSize(13)

  documento.text(
    'DETALLE DE PRESTAMOS',
    14,
    16,
  )

  autoTable(documento, {
    startY: 22,
    head: [[
      'Matricula',
      'Usuario',
      'Material',
      'Fecha prestamo',
      'Fecha esperada',
      'Fecha devolucion',
      'Modalidad',
      'Estado',
    ]],
    body: prestamos.map((prestamo) => [
      prestamo.usuario?.matricula ?? '',
      prestamo.usuario?.nombreCompleto ?? '',
      prestamo.tituloMaterial,
      formatearFecha(prestamo.fechaPrestamo),
      formatearFecha(prestamo.fechaDevolucionEsperada),
      formatearFecha(prestamo.fechaDevolucionReal),
      prestamo.tipoPrestamo,
      prestamo.estado,
    ]),
    theme: 'grid',
    headStyles: {
      fillColor: [23, 63, 50],
    },
    styles: {
      fontSize: 7,
      cellPadding: 2,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { cellWidth: 23 },
      1: { cellWidth: 38 },
      2: { cellWidth: 48 },
      3: { cellWidth: 25 },
      4: { cellWidth: 27 },
      5: { cellWidth: 27 },
      6: { cellWidth: 35 },
      7: { cellWidth: 20 },
    },
  })

  const totalPaginas = documento.getNumberOfPages()

  for (let pagina = 1; pagina <= totalPaginas; pagina++) {
    documento.setPage(pagina)

    documento.setFont('helvetica', 'normal')
    documento.setFontSize(8)

    documento.text(
      `Biblioteca TESJI | Página ${pagina} de ${totalPaginas}`,
      14,
      documento.internal.pageSize.getHeight() - 8,
    )
  }

  documento.save(`${obtenerNombreArchivo()}.pdf`)
}

// --------------------------------------------------
// TABLA DE RESUMEN
// --------------------------------------------------

function TablaResumen({
  titulo,
  registros,
  totalGeneral,
}: {
  titulo: string
  registros: RegistroResumen[]
  totalGeneral: number
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
      <div className="border-b border-[#D8DED8] bg-[#E8EEE7] px-4 py-3">
        <h3 className="font-semibold text-[#244A35]">
          {titulo}
        </h3>
      </div>

      {registros.length === 0 ? (
        <p className="p-5 text-center text-sm text-gray-500">
          No hay préstamos registrados para mostrar.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#35413A] text-white">
                <th className="px-4 py-3 font-semibold">
                  Clasificación
                </th>

                <th className="px-4 py-3 text-right font-semibold">
                  Préstamos
                </th>

                <th className="px-4 py-3 text-right font-semibold">
                  Porcentaje
                </th>
              </tr>
            </thead>

            <tbody>
              {registros.map((registro, indice) => (
                <tr
                  key={registro.nombre}
                  className={`border-b border-[#D8DED8] last:border-0 ${
                    indice % 2 === 0 ? 'bg-white' : 'bg-[#F4F6F3]'
                  } hover:bg-[#E9EEE8]`}
                >
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {registro.nombre}
                  </td>

                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-gray-800">
                    {registro.total}
                  </td>

                  <td className="px-4 py-3 text-right tabular-nums text-gray-600">
                    {calcularPorcentaje(
                      registro.total,
                      totalGeneral,
                    )}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="border-t border-[#D8DED8] bg-[#E8EEE7] font-semibold">
                <td className="px-4 py-3 text-[#244A35]">
                  Total
                </td>

                <td className="px-4 py-3 text-right tabular-nums text-[#244A35]">
                  {registros.reduce(
                    (total, registro) => total + registro.total,
                    0,
                  )}
                </td>

                <td className="px-4 py-3 text-right tabular-nums text-[#244A35]">
                  {totalGeneral > 0 ? '100%' : '0%'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  )
}

// --------------------------------------------------
// COMPONENTE PRINCIPAL
// --------------------------------------------------

export default function ReportePrestamos({
  prestamos,
}: ReportePrestamosProps) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroFecha, setFiltroFecha] =
    useState<FiltroFecha>('todo')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)

  const registrosPorPagina = 10

  // --------------------------------------------------
  // FILTRAR PRÉSTAMOS
  // --------------------------------------------------

  const prestamosFiltrados = useMemo(() => {
    const hoy = obtenerFechaActual()
    const inicioSemana = obtenerInicioSemana()
    const inicioMes = obtenerInicioMes()
    const texto = busqueda.trim().toLowerCase()

    return prestamos.filter((prestamo) => {
      const fechaPrestamo = normalizarFecha(
        prestamo.fechaPrestamo,
      )

      let coincideFecha = true

      if (filtroFecha === 'hoy') {
        coincideFecha = fechaPrestamo === hoy
      }

      if (filtroFecha === 'semana') {
        coincideFecha =
          fechaPrestamo >= inicioSemana &&
          fechaPrestamo <= hoy
      }

      if (filtroFecha === 'mes') {
        coincideFecha =
          fechaPrestamo >= inicioMes &&
          fechaPrestamo <= hoy
      }

      if (filtroFecha === 'personalizado') {
        if (!fechaInicio || !fechaFin || fechaInicio > fechaFin) {
          coincideFecha = false
        } else {
          coincideFecha =
            fechaPrestamo >= fechaInicio &&
            fechaPrestamo <= fechaFin
        }
      }

      if (!coincideFecha) return false

      if (!texto) return true

      const contenido = [
        prestamo.usuario?.nombreCompleto,
        prestamo.usuario?.matricula,
        prestamo.tituloMaterial,
        prestamo.codigoEjemplar,
        prestamo.estado,
        prestamo.tipoPrestamo,
        prestamo.responsable?.nombreCompleto,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return contenido.includes(texto)
    })
  }, [
    prestamos,
    busqueda,
    filtroFecha,
    fechaInicio,
    fechaFin,
  ])

  // --------------------------------------------------
  // PAGINACIÓN
  // --------------------------------------------------

  const totalPaginas = Math.max(
    1,
    Math.ceil(prestamosFiltrados.length / registrosPorPagina),
  )

  const prestamosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * registrosPorPagina

    return prestamosFiltrados.slice(
      inicio,
      inicio + registrosPorPagina,
    )
  }, [prestamosFiltrados, paginaActual])

  useEffect(() => {
    setPaginaActual(1)
  }, [busqueda, filtroFecha, fechaInicio, fechaFin])

  useEffect(() => {
    if (paginaActual > totalPaginas) {
      setPaginaActual(totalPaginas)
    }
  }, [paginaActual, totalPaginas])

  const limpiarFiltros = () => {
    setBusqueda('')
    setFiltroFecha('todo')
    setFechaInicio('')
    setFechaFin('')
    setPaginaActual(1)
  }

  // --------------------------------------------------
  // ESTADÍSTICAS SOBRE LOS RESULTADOS FILTRADOS
  // --------------------------------------------------

  const totalPrestamos = prestamosFiltrados.length

  const prestamosInternos = prestamosFiltrados.filter(
    (prestamo) =>
      prestamo.tipoPrestamo === 'Préstamo en sala',
  ).length

  const prestamosExternos = prestamosFiltrados.filter(
    (prestamo) =>
      prestamo.tipoPrestamo === 'Préstamo externo',
  ).length

  const prestamosSinClasificar =
    totalPrestamos -
    prestamosInternos -
    prestamosExternos

  const porCarrera = contarPor(
    prestamosFiltrados,
    (prestamo) =>
      prestamo.usuario?.carreraArea ?? 'No especificado',
  )

  const porGenero = contarPor(
    prestamosFiltrados,
    (prestamo) =>
      prestamo.usuario?.genero ?? 'No especificado',
  )

  const porModalidad: RegistroResumen[] = [
    {
      nombre: 'Internos (préstamo en sala)',
      total: prestamosInternos,
    },
    {
      nombre: 'Externos',
      total: prestamosExternos,
    },
    ...(prestamosSinClasificar > 0
      ? [
          {
            nombre: 'Sin clasificar',
            total: prestamosSinClasificar,
          },
        ]
      : []),
  ]

  const datosReporte: DatosReporte = {
    prestamos: prestamosFiltrados,
    totalPrestamos,
    prestamosInternos,
    prestamosExternos,
    prestamosSinClasificar,
    porCarrera,
    porGenero,
    porModalidad,
  }

  const primerRegistro =
    prestamosFiltrados.length === 0
      ? 0
      : (paginaActual - 1) * registrosPorPagina + 1

  const ultimoRegistro = Math.min(
    paginaActual * registrosPorPagina,
    prestamosFiltrados.length,
  )

  // --------------------------------------------------
  // INTERFAZ
  // --------------------------------------------------

  return (
    <div className="space-y-6">

      {/* FILTROS */}

      <section className="rounded-xl border border-[#D8DED8] bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-[#E3EDE4] p-2 text-[#285B43]">
            <CalendarDays size={19} />
          </div>

          <div>
            <h3 className="font-semibold text-[#244A35]">
              Filtros del reporte
            </h3>

            <p className="text-xs text-gray-500">
              Consulta los préstamos por fecha o utiliza la búsqueda.
            </p>
          </div>
        </div>

        {/* BUSCADOR */}

        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por usuario, matrícula, material, ejemplar o estado..."
            className="w-full rounded-lg border border-[#CBD5CB] bg-[#FAFBF9] py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#548B63] focus:ring-2 focus:ring-[#548B63]/20"
          />
        </div>

        {/* FILTROS RÁPIDOS */}

        <div className="flex flex-wrap gap-2">
          {[
            { valor: 'hoy', texto: 'Hoy' },
            { valor: 'semana', texto: 'Esta semana' },
            { valor: 'mes', texto: 'Este mes' },
            { valor: 'todo', texto: 'Todo el historial' },
            { valor: 'personalizado', texto: 'Personalizado' },
          ].map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() =>
                setFiltroFecha(opcion.valor as FiltroFecha)
              }
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                filtroFecha === opcion.valor
                  ? 'border-[#285B43] bg-[#285B43] text-white shadow-sm'
                  : 'border-[#CBD5CB] bg-white text-[#405448] hover:border-[#548B63] hover:bg-[#E8EEE7]'
              }`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>

        {/* RANGO PERSONALIZADO */}

        {filtroFecha === 'personalizado' && (
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#D8DED8] bg-[#F4F6F3] p-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fechaInicioReporte"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Fecha inicial
              </label>

              <input
                id="fechaInicioReporte"
                type="date"
                value={fechaInicio}
                max={fechaFin || obtenerFechaActual()}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5CB] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#548B63] focus:ring-2 focus:ring-[#548B63]/20"
              />
            </div>

            <div>
              <label
                htmlFor="fechaFinReporte"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Fecha final
              </label>

              <input
                id="fechaFinReporte"
                type="date"
                value={fechaFin}
                min={fechaInicio || undefined}
                max={obtenerFechaActual()}
                onChange={(e) => setFechaFin(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5CB] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#548B63] focus:ring-2 focus:ring-[#548B63]/20"
              />
            </div>

            {fechaInicio && fechaFin && fechaInicio > fechaFin && (
              <p className="text-sm font-medium text-red-600 sm:col-span-2">
                La fecha inicial no puede ser posterior a la fecha final.
              </p>
            )}
          </div>
        )}

        {/* CONTADOR Y LIMPIAR */}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E7E1] pt-4">
          <p className="text-sm text-gray-600">
            Se encontraron{' '}
            <span className="font-bold text-[#285B43]">
              {prestamosFiltrados.length}
            </span>{' '}
            préstamo(s).
          </p>

          <button
            type="button"
            onClick={limpiarFiltros}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5CB] bg-white px-3 py-2 text-sm font-semibold text-gray-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
          >
            <X size={16} />
            Limpiar filtros
          </button>
        </div>
      </section>

      {/* ENCABEZADO Y EXPORTACIONES */}

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Reporte general de préstamos
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Concentrado estadístico de los préstamos registrados en la biblioteca.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportarExcel(datosReporte)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            Exportar Excel
          </button>

          <button
            type="button"
            onClick={() => exportarPDF(datosReporte)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
          >
            Exportar PDF
          </button>

          <button
            type="button"
            onClick={() => exportarCSV(prestamosFiltrados)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Exportar CSV
          </button>
        </div>
      </div>

      {/* INDICADORES GENERALES */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-[#548CC7] bg-[#78A9DF] p-5 shadow-sm">
          <p className="text-sm font-bold text-[#173D69]">
            Total de préstamos
          </p>

          <p className="mt-2 text-3xl font-bold tabular-nums text-[#12345B]">
            {totalPrestamos}
          </p>

          <p className="mt-1 text-xs font-medium text-[#173D69]">
            Registros según los filtros
          </p>
        </div>

        <div className="rounded-xl border border-[#4D9B59] bg-[#75BD7D] p-5 shadow-sm">
          <p className="text-sm font-bold text-[#173F25]">
            Préstamos internos
          </p>

          <p className="mt-2 text-3xl font-bold tabular-nums text-[#12351E]">
            {prestamosInternos}
          </p>

          <p className="mt-1 text-xs font-medium text-[#173F25]">
            {calcularPorcentaje(
              prestamosInternos,
              totalPrestamos,
            )}{' '}
            del total
          </p>
        </div>

        <div className="rounded-xl border border-[#A17AC0] bg-[#B38BD1] p-5 shadow-sm">
          <p className="text-sm font-bold text-[#43265D]">
            Préstamos externos
          </p>

          <p className="mt-2 text-3xl font-bold tabular-nums text-[#38204F]">
            {prestamosExternos}
          </p>

          <p className="mt-1 text-xs font-medium text-[#43265D]">
            {calcularPorcentaje(
              prestamosExternos,
              totalPrestamos,
            )}{' '}
            del total
          </p>
        </div>
      </section>

      {/* AVISO DE REGISTROS ANTIGUOS */}

      {prestamosSinClasificar > 0 && (
        <p className="rounded-lg border border-[#C69A32] bg-[#F8E8B9] p-3 text-sm font-medium text-[#62420A] shadow-sm">
          Hay {prestamosSinClasificar} préstamo(s) cuyo tipo
          no coincide con las modalidades actuales. Se
          conservan como «Sin clasificar» para no alterar
          ni asumir datos históricos.
        </p>
      )}

      {/* TABLAS ESTADÍSTICAS */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <TablaResumen
          titulo="Préstamos por carrera o área"
          registros={porCarrera}
          totalGeneral={totalPrestamos}
        />

        <TablaResumen
          titulo="Préstamos por género"
          registros={porGenero}
          totalGeneral={totalPrestamos}
        />

        <div className="xl:col-span-2">
          <TablaResumen
            titulo="Préstamos por modalidad"
            registros={porModalidad}
            totalGeneral={totalPrestamos}
          />
        </div>
      </div>

      {/* DETALLE GENERAL DE PRÉSTAMOS */}

      <section className="overflow-hidden rounded-xl border border-[#D8DED8] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-[#D8DED8] bg-[#E8EEE7] px-4 py-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-[#244A35]">
              Detalle general de préstamos
            </h3>

            <p className="mt-1 text-xs text-gray-600">
              Registros que coinciden con los filtros seleccionados.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#285B43] px-3 py-1 text-xs font-bold text-white">
            {prestamosFiltrados.length} registros
          </span>
        </div>

        {prestamosFiltrados.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <Search
              size={32}
              className="mx-auto mb-3 text-gray-300"
            />

            <p className="font-semibold text-gray-600">
              No se encontraron préstamos.
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Intenta cambiar las fechas o los términos de búsqueda.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-[#35413A] text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      Usuario
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Matrícula
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Material
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Ejemplar
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Fecha de préstamo
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Modalidad
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Estado
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {prestamosPaginados.map((prestamo, indice) => (
                    <tr
                      key={prestamo.id}
                      className={`border-b border-[#D8DED8] last:border-0 ${
                        indice % 2 === 0 ? 'bg-white' : 'bg-[#F4F6F3]'
                      } hover:bg-[#E9EEE8]`}
                    >
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {prestamo.usuario?.nombreCompleto ?? 'No especificado'}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {prestamo.usuario?.matricula ?? 'Sin matrícula'}
                      </td>

                      <td className="max-w-[260px] px-4 py-3 text-gray-700">
                        <span className="block truncate">
                          {prestamo.tituloMaterial}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {prestamo.codigoEjemplar ?? 'Sin ejemplar'}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                        {formatearFecha(prestamo.fechaPrestamo)}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {prestamo.tipoPrestamo}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                            prestamo.estado === 'Devuelto'
                              ? 'bg-[#DCEFE0] text-[#24613A]'
                              : prestamo.estado === 'Vencido'
                                ? 'bg-[#F9DDD7] text-[#8A3429]'
                                : prestamo.estado === 'Cancelado'
                                  ? 'bg-gray-200 text-gray-700'
                                  : 'bg-[#DCE9F8] text-[#244A70]'
                          }`}
                        >
                          {prestamo.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINACIÓN */}

            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#D8DED8] bg-[#FAFBF9] px-4 py-3 sm:flex-row">
              <p className="text-sm text-gray-600">
                Mostrando{' '}
                <span className="font-semibold text-gray-800">
                  {primerRegistro}–{ultimoRegistro}
                </span>{' '}
                de{' '}
                <span className="font-semibold text-gray-800">
                  {prestamosFiltrados.length}
                </span>{' '}
                préstamos
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPaginaActual((pagina) => Math.max(1, pagina - 1))
                  }
                  disabled={paginaActual === 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5CB] bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-[#E8EEE7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Anterior
                </button>

                <span className="rounded-lg bg-[#285B43] px-3 py-2 text-sm font-bold text-white">
                  {paginaActual} / {totalPaginas}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPaginaActual((pagina) =>
                      Math.min(totalPaginas, pagina + 1),
                    )
                  }
                  disabled={paginaActual === totalPaginas}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5CB] bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-[#E8EEE7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
