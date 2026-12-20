
import * as XLSX from 'xlsx'

import type { Libro } from '../types/libros.types'
import type { Acceso } from '../types/accesos.types'
import type { Prestamo } from '../types/prestamos.types'
import type { Devolucion } from '../types/devoluciones.types'
import type { Donacion } from '../types/donaciones.types'

import type {
  TipoReporte,
  FiltroMovimientoAcceso,
  ResultadoReporte,
  ResumenReportes,
  FilaReporte,
  EstadisticaGenero,
} from '../types/reportes.types'

const CLAVES = {
  accesos: 'biblioteca_accesos',
  materiales: 'biblioteca_libros',
  prestamos: 'biblioteca_prestamos',
  devoluciones: 'biblioteca_devoluciones',
  donaciones: 'biblioteca_donaciones',
} as const

/**
 * Lee información del almacenamiento local.
 */
function leerStorage<T>(clave: string): T[] {
  try {
    const contenido = localStorage.getItem(clave)

    if (!contenido) {
      return []
    }

    const datos: unknown = JSON.parse(contenido)

    return Array.isArray(datos) ? (datos as T[]) : []
  } catch {
    return []
  }
}

/**
 * Convierte una fecha a YYYY-MM-DD.
 * Admite fechas ISO y fechas antiguas DD/MM/YYYY.
 */
function normalizarFecha(valor?: string): string {
  if (!valor) {
    return ''
  }

  const texto = String(valor).trim()

  if (/^\d{4}-\d{2}-\d{2}/.test(texto)) {
    return texto.slice(0, 10)
  }

  const fechaLocal = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)

  if (fechaLocal) {
    return `${fechaLocal[3]}-${fechaLocal[2]}-${fechaLocal[1]}`
  }

  const fecha = new Date(texto)

  if (Number.isNaN(fecha.getTime())) {
    return ''
  }

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

/**
 * Obtiene la fecha de un acceso.
 * Primero utiliza fechaHora y después los campos antiguos.
 */
function obtenerFechaAcceso(acceso: Acceso): string {
  if (acceso.fechaHora) {
    return normalizarFecha(acceso.fechaHora)
  }

  if (acceso.fecha) {
    return normalizarFecha(acceso.fecha)
  }

  return ''
}

/**
 * Comprueba si una fecha pertenece al periodo consultado.
 */
function estaEnPeriodo(
  fecha: string,
  fechaInicio: string,
  fechaFin: string,
): boolean {
  if (!fecha) {
    return false
  }

  if (fechaInicio && fecha < fechaInicio) {
    return false
  }

  if (fechaFin && fecha > fechaFin) {
    return false
  }

  return true
}

/**
 * Filtra registros por fecha.
 */
function filtrarPorFecha<T>(
  registros: T[],
  obtenerFecha: (registro: T) => string,
  fechaInicio: string,
  fechaFin: string,
): T[] {
  return registros.filter((registro) =>
    estaEnPeriodo(
      obtenerFecha(registro),
      fechaInicio,
      fechaFin,
    ),
  )
}

/**
 * Genera las estadísticas de género de los préstamos.
 */
function generarEstadisticasGenero(
  prestamos: Prestamo[],
): EstadisticaGenero[] {
  const cantidades = new Map<string, number>()

  prestamos.forEach((prestamo) => {
    const genero = prestamo.usuario?.genero || 'No especificado'

    cantidades.set(
      genero,
      (cantidades.get(genero) ?? 0) + 1,
    )
  })

  const total = prestamos.length

  return Array.from(cantidades.entries()).map(
    ([genero, cantidad]) => ({
      genero,
      cantidad,
      porcentaje: total > 0
        ? Number(((cantidad / total) * 100).toFixed(2))
        : 0,
    }),
  )
}

/**
 * Genera el reporte de accesos.
 */
function generarReporteAccesos(
  fechaInicio: string,
  fechaFin: string,
  filtroMovimiento: FiltroMovimientoAcceso,
): ResultadoReporte {
  const accesos = filtrarPorFecha(
    leerStorage<Acceso>(CLAVES.accesos),
    obtenerFechaAcceso,
    fechaInicio,
    fechaFin,
  ).filter((acceso) => {
    if (filtroMovimiento === 'ingresos') {
      return acceso.movimiento === 'Entrada'
    }

    if (filtroMovimiento === 'salidas') {
      return acceso.movimiento === 'Salida'
    }

    return true
  })

  const columnas = [
    { clave: 'fecha', titulo: 'Fecha' },
    { clave: 'hora', titulo: 'Hora' },
    { clave: 'matricula', titulo: 'Matrícula' },
    { clave: 'nombreCompleto', titulo: 'Nombre' },
    { clave: 'tipoUsuario', titulo: 'Tipo de usuario' },
    { clave: 'movimiento', titulo: 'Movimiento' },
    { clave: 'metodo', titulo: 'Método de acceso' },
  ]

  const filas: FilaReporte[] = accesos.map((acceso) => {
    const fecha = obtenerFechaAcceso(acceso)

    const hora = acceso.fechaHora
      ? new Date(acceso.fechaHora).toLocaleTimeString('es-MX')
      : acceso.hora || 'No registrada'

    return {
      fecha: fecha || 'Sin fecha',
      hora,
      matricula: acceso.matricula,
      nombreCompleto: acceso.nombreCompleto,
      tipoUsuario: acceso.tipoUsuario,
      movimiento: acceso.movimiento,
      metodo: acceso.metodo,
    }
  })

  return {
    titulo: 'Reporte de accesos',
    descripcion: 'Registro de entradas y salidas de usuarios.',
    columnas,
    filas,
    total: filas.length,
  }
}

/**
 * Genera el reporte del catálogo de materiales.
 */
function generarReporteMateriales(
  fechaInicio: string,
  fechaFin: string,
): ResultadoReporte {
  const materiales = filtrarPorFecha(
    leerStorage<Libro>(CLAVES.materiales),
    (libro) => normalizarFecha(libro.fechaRegistro),
    fechaInicio,
    fechaFin,
  )

  const columnas = [
    { clave: 'claveInterna', titulo: 'Clave interna' },
    { clave: 'titulo', titulo: 'Título' },
    { clave: 'autores', titulo: 'Autores' },
    { clave: 'tipoMaterial', titulo: 'Tipo de material' },
    { clave: 'editorial', titulo: 'Editorial' },
    { clave: 'anioPublicacion', titulo: 'Año de publicación' },
    { clave: 'isbn', titulo: 'ISBN' },
    { clave: 'areaConocimiento', titulo: 'Área de conocimiento' },
    { clave: 'estado', titulo: 'Estado' },
    { clave: 'fechaRegistro', titulo: 'Fecha de registro' },
  ]

  const filas: FilaReporte[] = materiales.map((libro) => ({
    claveInterna: libro.claveInterna,
    titulo: libro.titulo,
    autores: (libro.autores ?? []).join(', '),
    tipoMaterial: libro.tipoMaterial,
    editorial: libro.editorial,
    anioPublicacion: libro.anioPublicacion,
    isbn: libro.isbn || 'No registrado',
    areaConocimiento: libro.areaConocimiento,
    estado: libro.estado,
    fechaRegistro: normalizarFecha(libro.fechaRegistro) || 'Sin fecha',
  }))

  return {
    titulo: 'Reporte de materiales',
    descripcion: 'Materiales registrados en el catálogo bibliográfico.',
    columnas,
    filas,
    total: filas.length,
  }
}

/**
 * Genera el reporte de préstamos.
 */
function generarReportePrestamos(
  fechaInicio: string,
  fechaFin: string,
): ResultadoReporte {
  const prestamos = filtrarPorFecha(
    leerStorage<Prestamo>(CLAVES.prestamos),
    (prestamo) => normalizarFecha(prestamo.fechaPrestamo),
    fechaInicio,
    fechaFin,
  )

  const columnas = [
    { clave: 'id', titulo: 'Folio' },
    { clave: 'matricula', titulo: 'Matrícula' },
    { clave: 'nombreUsuario', titulo: 'Usuario' },
    { clave: 'genero', titulo: 'Género' },
    { clave: 'tipoUsuario', titulo: 'Tipo de usuario' },
    { clave: 'tituloMaterial', titulo: 'Material' },
    { clave: 'fechaPrestamo', titulo: 'Fecha de préstamo' },
    { clave: 'fechaDevolucionEsperada', titulo: 'Fecha esperada de devolución' },
    { clave: 'fechaDevolucionReal', titulo: 'Fecha real de devolución' },
    { clave: 'tipoPrestamo', titulo: 'Tipo de préstamo' },
    { clave: 'estado', titulo: 'Estado' },
    { clave: 'responsable', titulo: 'Responsable' },
  ]

  const filas: FilaReporte[] = prestamos.map((prestamo) => ({
    id: prestamo.id,
    matricula: prestamo.usuario?.matricula || 'No registrada',
    nombreUsuario: prestamo.usuario?.nombreCompleto || 'No registrado',
    genero: prestamo.usuario?.genero || 'No especificado',
    tipoUsuario: prestamo.usuario?.tipoUsuario || 'No especificado',
    tituloMaterial: prestamo.tituloMaterial,
    fechaPrestamo: normalizarFecha(prestamo.fechaPrestamo),
    fechaDevolucionEsperada: normalizarFecha(
      prestamo.fechaDevolucionEsperada,
    ),
    fechaDevolucionReal: prestamo.fechaDevolucionReal
      ? normalizarFecha(prestamo.fechaDevolucionReal)
      : 'Pendiente',
    tipoPrestamo: prestamo.tipoPrestamo,
    estado: prestamo.estado,
    responsable: prestamo.responsable?.nombreCompleto || 'No registrado',
  }))

  return {
    titulo: 'Reporte de préstamos',
    descripcion: 'Préstamos registrados durante el periodo consultado.',
    columnas,
    filas,
    total: filas.length,
    estadisticasGenero: generarEstadisticasGenero(prestamos),
  }
}

/**
 * Genera el reporte de devoluciones.
 */
function generarReporteDevoluciones(
  fechaInicio: string,
  fechaFin: string,
): ResultadoReporte {
  const devoluciones = filtrarPorFecha(
    leerStorage<Devolucion>(CLAVES.devoluciones),
    (devolucion) => normalizarFecha(devolucion.fechaDevolucion),
    fechaInicio,
    fechaFin,
  )

  const columnas = [
    { clave: 'id', titulo: 'Folio' },
    { clave: 'idPrestamo', titulo: 'Folio de préstamo' },
    { clave: 'matricula', titulo: 'Matrícula' },
    { clave: 'nombreUsuario', titulo: 'Usuario' },
    { clave: 'carreraArea', titulo: 'Carrera o área' },
    { clave: 'tituloMaterial', titulo: 'Material' },
    { clave: 'fechaDevolucion', titulo: 'Fecha de devolución' },
    { clave: 'estadoFisicoDevolucion', titulo: 'Estado físico' },
    { clave: 'renovacionesRealizadas', titulo: 'Renovaciones' },
    { clave: 'responsable', titulo: 'Responsable' },
    { clave: 'observaciones', titulo: 'Observaciones' },
  ]

  const filas: FilaReporte[] = devoluciones.map((devolucion) => ({
    id: devolucion.id,
    idPrestamo: devolucion.idPrestamo,
    matricula: devolucion.matricula,
    nombreUsuario: devolucion.nombreUsuario,
    carreraArea: devolucion.carreraArea,
    tituloMaterial: devolucion.tituloMaterial,
    fechaDevolucion: normalizarFecha(devolucion.fechaDevolucion),
    estadoFisicoDevolucion: devolucion.estadoFisicoDevolucion,
    renovacionesRealizadas: devolucion.renovacionesRealizadas,
    responsable: devolucion.responsable,
    observaciones: devolucion.observaciones || 'Sin observaciones',
  }))

  return {
    titulo: 'Reporte de devoluciones',
    descripcion: 'Devoluciones registradas durante el periodo consultado.',
    columnas,
    filas,
    total: filas.length,
  }
}

/**
 * Genera el reporte de donaciones.
 */
function generarReporteDonaciones(
  fechaInicio: string,
  fechaFin: string,
): ResultadoReporte {
  const donaciones = filtrarPorFecha(
    leerStorage<Donacion>(CLAVES.donaciones),
    (donacion) => normalizarFecha(donacion.fechaRegistro),
    fechaInicio,
    fechaFin,
  )

  const columnas = [
    { clave: 'numero', titulo: 'Número' },
    { clave: 'nombreLibro', titulo: 'Material donado' },
    { clave: 'autores', titulo: 'Autores' },
    { clave: 'tipoMaterial', titulo: 'Tipo de material' },
    { clave: 'cantidadRecibida', titulo: 'Cantidad recibida' },
    { clave: 'carreraDonante', titulo: 'Carrera del donante' },
    { clave: 'donacionAdquisicion', titulo: 'Tipo de adquisición' },
    { clave: 'asignacionArea', titulo: 'Área asignada' },
    { clave: 'idMaterial', titulo: 'ID de material' },
    { clave: 'codigosEjemplares', titulo: 'Códigos de ejemplares' },
    { clave: 'fechaRegistro', titulo: 'Fecha de registro' },
  ]

  const filas: FilaReporte[] = donaciones.map((donacion) => ({
    numero: donacion.numero,
    nombreLibro: donacion.nombreLibro,
    autores: (donacion.autores ?? [])
      .map((autor) => autor.nombre)
      .filter(Boolean)
      .join(', '),
    tipoMaterial: donacion.tipoMaterial,
    cantidadRecibida: donacion.cantidadRecibida,
    carreraDonante: donacion.carreraDonante,
    donacionAdquisicion: donacion.donacionAdquisicion,
    asignacionArea: donacion.asignacionArea,
    idMaterial: donacion.idMaterial,
    codigosEjemplares: (donacion.codigosEjemplares ?? []).join(', '),
    fechaRegistro: normalizarFecha(donacion.fechaRegistro),
  }))

  return {
    titulo: 'Reporte de donaciones',
    descripcion: 'Donaciones registradas durante el periodo consultado.',
    columnas,
    filas,
    total: filas.length,
  }
}

/**
 * Genera el reporte solicitado.
 */
export function generarReporte(
  tipo: TipoReporte,
  fechaInicio: string,
  fechaFin: string,
  filtroMovimiento: FiltroMovimientoAcceso = 'ambos',
): ResultadoReporte {
  switch (tipo) {
    case 'accesos':
      return generarReporteAccesos(
        fechaInicio,
        fechaFin,
        filtroMovimiento,
      )

    case 'materiales':
      return generarReporteMateriales(fechaInicio, fechaFin)

    case 'prestamos':
      return generarReportePrestamos(fechaInicio, fechaFin)

    case 'devoluciones':
      return generarReporteDevoluciones(fechaInicio, fechaFin)

    case 'donaciones':
      return generarReporteDonaciones(fechaInicio, fechaFin)

    default:
      return {
        titulo: 'Reporte',
        descripcion: 'No se encontró el tipo de reporte solicitado.',
        columnas: [],
        filas: [],
        total: 0,
      }
  }
}

/**
 * Obtiene el resumen de todos los reportes para un periodo.
 */
export function obtenerResumenReportes(
  fechaInicio: string,
  fechaFin: string,
): ResumenReportes {
  const accesos = filtrarPorFecha(
    leerStorage<Acceso>(CLAVES.accesos),
    obtenerFechaAcceso,
    fechaInicio,
    fechaFin,
  )

  const materiales = filtrarPorFecha(
    leerStorage<Libro>(CLAVES.materiales),
    (libro) => normalizarFecha(libro.fechaRegistro),
    fechaInicio,
    fechaFin,
  )

  const prestamos = filtrarPorFecha(
    leerStorage<Prestamo>(CLAVES.prestamos),
    (prestamo) => normalizarFecha(prestamo.fechaPrestamo),
    fechaInicio,
    fechaFin,
  )

  const devoluciones = filtrarPorFecha(
    leerStorage<Devolucion>(CLAVES.devoluciones),
    (devolucion) => normalizarFecha(devolucion.fechaDevolucion),
    fechaInicio,
    fechaFin,
  )

  const donaciones = filtrarPorFecha(
    leerStorage<Donacion>(CLAVES.donaciones),
    (donacion) => normalizarFecha(donacion.fechaRegistro),
    fechaInicio,
    fechaFin,
  )

  return {
    accesos: accesos.length,
    materiales: materiales.length,
    prestamos: prestamos.length,
    devoluciones: devoluciones.length,
    donaciones: donaciones.length,
  }
}

/**
 * Exporta el reporte visible a un archivo Excel.
 */
export function exportarReporteExcel(
  reporte: ResultadoReporte,
): void {
  const encabezados = reporte.columnas.map(
    (columna) => columna.titulo,
  )

  const datos = reporte.filas.map((fila) =>
    reporte.columnas.map((columna) =>
      fila[columna.clave] ?? '',
    ),
  )

  const hoja = XLSX.utils.aoa_to_sheet([
    encabezados,
    ...datos,
  ])

  hoja['!cols'] = reporte.columnas.map((columna) => ({
    wch: Math.max(columna.titulo.length + 4, 16),
  }))

  const libro = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(
    libro,
    hoja,
    'Reporte',
  )

  const nombreArchivo = reporte.titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .toLowerCase()

  XLSX.writeFile(
    libro,
    `${nombreArchivo || 'reporte'}_${new Date().toISOString().slice(0, 10)}.xlsx`,
  )
}
