
import type {
  Libro,
  EstadoEjemplar,
} from '../types/libros.types'

import type {
  ConfiguracionInventario,
  DatosMovimientoInventario,
  ExistenciasPorEstado,
  InventarioMaterial,
  ModalidadInventario,
  MovimientoInventario,
} from '../types/inventario.types'

const CLAVE_CONFIGURACIONES = 'biblioteca_inventario'
const CLAVE_MOVIMIENTOS = 'biblioteca_movimientos_inventario'

const ESTADOS: EstadoEjemplar[] = [
  'Disponible',
  'Prestado',
  'En reparación',
  'Extraviado',
  'Dado de baja',
]

function crearExistenciasVacias(): ExistenciasPorEstado {
  return {
    Disponible: 0,
    Prestado: 0,
    'En reparación': 0,
    Extraviado: 0,
    'Dado de baja': 0,
  }
}

function obtenerFechaActual(): string {
  return new Date().toISOString()
}

function leerStorage<T>(clave: string, valorInicial: T): T {
  try {
    const contenido = localStorage.getItem(clave)

    if (!contenido) {
      return valorInicial
    }

    return JSON.parse(contenido) as T
  } catch {
    return valorInicial
  }
}

function guardarStorage<T>(clave: string, datos: T): void {
  localStorage.setItem(clave, JSON.stringify(datos))
}

function guardarConfiguraciones(
  configuraciones: ConfiguracionInventario[],
): void {
  guardarStorage(CLAVE_CONFIGURACIONES, configuraciones)
}

/**
 * Obtiene las configuraciones guardadas.
 */
export function obtenerConfiguracionesInventario():
  ConfiguracionInventario[] {
  return leerStorage<ConfiguracionInventario[]>(
    CLAVE_CONFIGURACIONES,
    [],
  )
}

/**
 * Guarda o actualiza la configuración de un material.
 */
export function guardarConfiguracionInventario(
  configuracion: ConfiguracionInventario,
): void {
  const configuraciones = obtenerConfiguracionesInventario()

  const actualizadas = configuraciones.filter(
    item => item.idMaterial !== configuracion.idMaterial,
  )

  actualizadas.push({
    ...configuracion,
    fechaActualizacion: obtenerFechaActual(),
  })

  guardarConfiguraciones(actualizadas)
}

/**
 * Obtiene la configuración de un material.
 *
 * Si todavía no existe, genera una configuración inicial.
 */
export function obtenerConfiguracionMaterial(
  libro: Libro,
): ConfiguracionInventario {
  const configuraciones = obtenerConfiguracionesInventario()

  const existente = configuraciones.find(
    item => item.idMaterial === libro.id,
  )

  if (existente) {
    return existente
  }

  return {
    idMaterial: libro.id,
    modalidad: (libro.ejemplares ?? []).length > 0
      ? 'Individual'
      : 'Cantidad',
    existencias: crearExistenciasVacias(),
    fechaActualizacion: obtenerFechaActual(),
  }
}

/**
 * Cuenta los ejemplares individuales según su estado.
 */
export function contarEjemplaresIndividuales(
  libro: Libro,
): ExistenciasPorEstado {
  const existencias = crearExistenciasVacias()

  ;(libro.ejemplares ?? []).forEach(ejemplar => {
    if (ESTADOS.includes(ejemplar.estado)) {
      existencias[ejemplar.estado] += 1
    }
  })

  return existencias
}

/**
 * Calcula la información completa de un material.
 */
export function obtenerInventarioMaterial(
  libro: Libro,
): InventarioMaterial {
  const configuracion = obtenerConfiguracionMaterial(libro)

  const individuales = contarEjemplaresIndividuales(libro)

  const cantidades = {
    ...crearExistenciasVacias(),
    ...configuracion.existencias,
  }

  const totalIndividuales = Object.values(individuales)
    .reduce((total, cantidad) => total + cantidad, 0)

  const totalPorCantidad = Object.values(cantidades)
    .reduce((total, cantidad) => total + cantidad, 0)

  const totalExistencias = totalIndividuales + totalPorCantidad

  return {
    idMaterial: libro.id,
    titulo: libro.titulo,
    tipoMaterial: libro.tipoMaterial,
    claveInterna: libro.claveInterna,
    editorial: libro.editorial,
    estadoMaterial: libro.estado,
    modalidad: configuracion.modalidad,

    totalIndividuales,
    totalPorCantidad,
    totalExistencias,

    individuales,
    cantidades,

    disponibles:
      individuales.Disponible + cantidades.Disponible,

    prestados:
      individuales.Prestado + cantidades.Prestado,

    enReparacion:
      individuales['En reparación'] +
      cantidades['En reparación'],

    extraviados:
      individuales.Extraviado + cantidades.Extraviado,

    dadosDeBaja:
      individuales['Dado de baja'] +
      cantidades['Dado de baja'],
  }
}

/**
 * Genera el inventario completo a partir del catálogo.
 */
export function obtenerInventarioCompleto(
  libros: Libro[],
): InventarioMaterial[] {
  return libros.map(libro => obtenerInventarioMaterial(libro))
}

/**
 * Obtiene los movimientos registrados.
 */
export function obtenerMovimientosInventario():
  MovimientoInventario[] {
  return leerStorage<MovimientoInventario[]>(
    CLAVE_MOVIMIENTOS,
    [],
  )
}

/**
 * Registra un movimiento y guarda sus cambios.
 *
 * La configuración y el historial se escriben como parte
 * de la misma operación. Si ocurre un error, se intenta
 * restaurar el contenido anterior de ambas claves.
 */
export function registrarMovimientoInventario(
  datos: DatosMovimientoInventario,
  libros: Libro[],
): MovimientoInventario {
  const libro = libros.find(
    item => item.id === datos.idMaterial,
  )

  if (!libro) {
    throw new Error('No se encontró el material seleccionado.')
  }

  const cantidad = Number(datos.cantidad)

  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    throw new Error(
      'La cantidad debe ser un número entero mayor a cero.',
    )
  }

  if (!datos.motivo.trim()) {
    throw new Error('Debes indicar el motivo del movimiento.')
  }

  if (!ESTADOS.includes(datos.estado)) {
    throw new Error('Selecciona un estado válido.')
  }

  const configuraciones = obtenerConfiguracionesInventario()
  const configuracion = obtenerConfiguracionMaterial(libro)

  if (configuracion.modalidad === 'Individual') {
    throw new Error(
      'Este material utiliza ejemplares individuales. Administra sus existencias desde el catálogo o cambia su modalidad a Mixto para manejar unidades agrupadas.',
    )
  }

  const existencias: ExistenciasPorEstado = {
    ...crearExistenciasVacias(),
    ...configuracion.existencias,
  }

  if (datos.tipo === 'Alta') {
    existencias[datos.estado] += cantidad
  }

  if (datos.tipo === 'Baja') {
    if (datos.estado === 'Dado de baja') {
      throw new Error(
        'No puedes dar de baja unidades que ya están dadas de baja.',
      )
    }

    if (existencias[datos.estado] < cantidad) {
      throw new Error(
        'No hay suficientes existencias en ese estado para registrar la baja.',
      )
    }

    if (datos.estado === 'Prestado') {
      throw new Error(
        'No puedes dar de baja unidades que están prestadas.',
      )
    }

    existencias[datos.estado] -= cantidad
    existencias['Dado de baja'] += cantidad
  }

  if (datos.tipo === 'Ajuste') {
    existencias[datos.estado] += cantidad
  }

  if (datos.tipo === 'Cambio de estado') {
    if (!datos.estadoAnterior || !datos.estadoNuevo) {
      throw new Error(
        'Debes seleccionar el estado anterior y el estado nuevo.',
      )
    }

    if (
      !ESTADOS.includes(datos.estadoAnterior) ||
      !ESTADOS.includes(datos.estadoNuevo)
    ) {
      throw new Error('Selecciona estados válidos.')
    }

    if (datos.estadoAnterior === datos.estadoNuevo) {
      throw new Error('Los estados seleccionados son iguales.')
    }

    if (existencias[datos.estadoAnterior] < cantidad) {
      throw new Error(
        'No hay suficientes unidades en el estado de origen.',
      )
    }

    existencias[datos.estadoAnterior] -= cantidad
    existencias[datos.estadoNuevo] += cantidad
  }

  const fechaActual = obtenerFechaActual()

  const configuracionActualizada: ConfiguracionInventario = {
    ...configuracion,
    existencias,
    fechaActualizacion: fechaActual,
  }

  const configuracionesActualizadas = configuraciones.filter(
    item => item.idMaterial !== libro.id,
  )

  configuracionesActualizadas.push(configuracionActualizada)

  const movimientosAnteriores = obtenerMovimientosInventario()

  const siguienteId = Math.max(
    Date.now(),
    ...movimientosAnteriores.map(item => item.id + 1),
  )

  const nuevoMovimiento: MovimientoInventario = {
    id: siguienteId,
    idMaterial: libro.id,
    tituloMaterial: libro.titulo,
    tipo: datos.tipo,
    cantidad,
    estado: datos.estado,
    estadoAnterior: datos.estadoAnterior,
    estadoNuevo: datos.estadoNuevo,
    motivo: datos.motivo.trim(),
    responsable: datos.responsable.trim() || 'Administrador',
    fecha: fechaActual,
  }

  const configuracionAnterior = localStorage.getItem(
    CLAVE_CONFIGURACIONES,
  )

  const movimientosAnterioresStorage = localStorage.getItem(
    CLAVE_MOVIMIENTOS,
  )

  try {
    guardarStorage(
      CLAVE_CONFIGURACIONES,
      configuracionesActualizadas,
    )

    guardarStorage(
      CLAVE_MOVIMIENTOS,
      [nuevoMovimiento, ...movimientosAnteriores],
    )
  } catch {
    try {
      if (configuracionAnterior === null) {
        localStorage.removeItem(CLAVE_CONFIGURACIONES)
      } else {
        localStorage.setItem(
          CLAVE_CONFIGURACIONES,
          configuracionAnterior,
        )
      }

      if (movimientosAnterioresStorage === null) {
        localStorage.removeItem(CLAVE_MOVIMIENTOS)
      } else {
        localStorage.setItem(
          CLAVE_MOVIMIENTOS,
          movimientosAnterioresStorage,
        )
      }
    } catch {
      // Se conserva el error original de guardado.
    }

    throw new Error(
      'No se pudo guardar el movimiento en el almacenamiento local. Comprueba el espacio disponible del navegador.',
    )
  }

  return nuevoMovimiento
}

/**
 * Cambia la modalidad de control de un material.
 */
export function actualizarModalidadInventario(
  libro: Libro,
  modalidad: ModalidadInventario,
): void {
  const configuracion = obtenerConfiguracionMaterial(libro)

  if (
    modalidad === 'Cantidad' &&
    (libro.ejemplares ?? []).length > 0
  ) {
    throw new Error(
      'Este material tiene ejemplares individuales. Utiliza la modalidad Mixto para conservarlos.',
    )
  }

  if (
    modalidad === 'Individual' &&
    Object.values(configuracion.existencias)
      .some(cantidad => cantidad > 0)
  ) {
    throw new Error(
      'Este material tiene existencias por cantidad. Primero debes regularizarlas antes de cambiar a Individual.',
    )
  }

  guardarConfiguracionInventario({
    ...configuracion,
    modalidad,
    fechaActualizacion: obtenerFechaActual(),
  })
}

/**
 * Obtiene el resumen general del inventario.
 */
export function obtenerResumenInventario(
  libros: Libro[],
) {
  const inventario = obtenerInventarioCompleto(libros)

  return {
    totalMateriales: inventario.length,

    materialesActivos: inventario.filter(
      item => item.estadoMaterial === 'Activo',
    ).length,

    materialesInactivos: inventario.filter(
      item => item.estadoMaterial === 'Inactivo',
    ).length,

    totalExistencias: inventario.reduce(
      (total, item) => total + item.totalExistencias,
      0,
    ),

    disponibles: inventario.reduce(
      (total, item) => total + item.disponibles,
      0,
    ),

    prestados: inventario.reduce(
      (total, item) => total + item.prestados,
      0,
    ),

    enReparacion: inventario.reduce(
      (total, item) => total + item.enReparacion,
      0,
    ),

    extraviados: inventario.reduce(
      (total, item) => total + item.extraviados,
      0,
    ),

    dadosDeBaja: inventario.reduce(
      (total, item) => total + item.dadosDeBaja,
      0,
    ),
  }
}
