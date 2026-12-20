
import type {
  Donacion,
  DatosDonacion,
  AutorDonacion,
} from '../types/donaciones.types'

import type {
  Libro,
  Ejemplar,
} from '../types/libros.types'

const CLAVE_DONACIONES = 'biblioteca_donaciones'
const CLAVE_LIBROS = 'biblioteca_libros'
const CLAVE_CONTADOR = 'biblioteca_contador_ejemplares_donacion'

function leerStorage<T>(clave: string, inicial: T): T {
  try {
    const contenido = localStorage.getItem(clave)
    return contenido ? (JSON.parse(contenido) as T) : inicial
  } catch {
    return inicial
  }
}

function guardarStorage<T>(clave: string, datos: T): void {
  localStorage.setItem(clave, JSON.stringify(datos))
}

function normalizarDonacion(
  registro: Record<string, unknown>,
): Donacion {
  let autores: AutorDonacion[]

  if (Array.isArray(registro.autores)) {
    autores = registro.autores as AutorDonacion[]
  } else {
    autores = [1, 2, 3, 4, 5]
      .map((numero) => ({
        nombre: String(registro[`autor${numero}`] ?? ''),
        vc: String(registro[`autor${numero}VC`] ?? ''),
      }))
      .filter((autor) => autor.nombre.trim() || autor.vc.trim())
  }

  return {
    ...registro,
    autores,
  } as Donacion
}

export function obtenerDonaciones(): Donacion[] {
  const registros = leerStorage<unknown[]>(CLAVE_DONACIONES, [])

  return registros.map((registro) =>
    normalizarDonacion(registro as Record<string, unknown>),
  )
}

export function obtenerLibrosDonaciones(): Libro[] {
  return leerStorage<Libro[]>(CLAVE_LIBROS, [])
}

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function obtenerAutores(datos: DatosDonacion): string[] {
  return (datos.autores ?? [])
    .map((autor) => autor.nombre.trim())
    .filter(Boolean)
}

function combinarAutores(
  existentes: string[],
  nuevos: string[],
): string[] {
  const resultado = [...existentes]

  const registrados = new Set(
    existentes.map(normalizarTexto),
  )

  nuevos.forEach((autor) => {
    const nombre = normalizarTexto(autor)

    if (nombre && !registrados.has(nombre)) {
      resultado.push(autor)
      registrados.add(nombre)
    }
  })

  return resultado
}

function generarCodigoEjemplar(): string {
  const siguiente =
    Number(localStorage.getItem(CLAVE_CONTADOR) || '0') + 1

  localStorage.setItem(CLAVE_CONTADOR, String(siguiente))

  return `DON-${String(siguiente).padStart(6, '0')}`
}

function obtenerUbicacion(datos: DatosDonacion) {
  return {
    pasillo: datos.letraPasillo.trim(),
    estante: datos.anaquel.trim(),
    nivel: datos.bandeja.trim(),
  }
}

function crearEjemplares(datos: DatosDonacion): Ejemplar[] {
  const ejemplares: Ejemplar[] = []
  const ubicacion = obtenerUbicacion(datos)

  for (let i = 0; i < datos.cantidadRecibida; i += 1) {
    ejemplares.push({
      id: Date.now() + i,
      codigo: generarCodigoEjemplar(),
      estado: 'Disponible',
      ubicacion,
      fechaRegistro: new Date().toISOString(),
    })
  }

  return ejemplares
}

function buscarMaterialExistente(
  libros: Libro[],
  datos: DatosDonacion,
): Libro | undefined {
  const isbn = normalizarTexto(datos.isbn)
  const clave = normalizarTexto(datos.clave)

  return libros.find((libro) => {
    const coincideISBN =
      isbn !== '' &&
      normalizarTexto(libro.isbn || '') === isbn

    const coincideClave =
      clave !== '' &&
      normalizarTexto(libro.claveInterna) === clave

    return coincideISBN || coincideClave
  })
}

function crearLibroDesdeDonacion(
  datos: DatosDonacion,
  ejemplares: Ejemplar[],
): Libro {
  const fecha = new Date().toISOString()

  return {
    id: Date.now(),
    titulo: datos.nombreLibro.trim(),
    autores: obtenerAutores(datos),
    tipoMaterial: datos.tipoMaterial,
    clasificacion: datos.asignacionArea.trim(),
    editorial: datos.editorial.trim() || datos.editorial2.trim(),
    anioPublicacion:
      Number(datos.anio) || new Date().getFullYear(),
    isbn: datos.isbn.trim() || undefined,
    descripcion: datos.descripcion.trim(),
    claveInterna: datos.clave.trim(),
    areaConocimiento:
      datos.subarea.trim() || datos.asignacionArea.trim(),
    ubicacion: obtenerUbicacion(datos),
    ejemplares,
    historialPrestamos: [],
    estado: 'Activo',
    fechaRegistro: fecha,
    fechaActualizacion: fecha,
  }
}

function validarDatosDonacion(datos: DatosDonacion): void {
  if (!datos.nombreLibro.trim()) {
    throw new Error('El nombre del material es obligatorio.')
  }

  if (
    !Number.isInteger(datos.cantidadRecibida) ||
    datos.cantidadRecibida < 1
  ) {
    throw new Error('La cantidad recibida debe ser al menos 1.')
  }

  if (!datos.clave.trim() && !datos.isbn.trim()) {
    throw new Error(
      'Debes proporcionar el ISBN o la clave del material.',
    )
  }
}

export function registrarDonacion(
  datos: DatosDonacion,
): Donacion {
  validarDatosDonacion(datos)

  const libros = obtenerLibrosDonaciones()
  const ejemplaresNuevos = crearEjemplares(datos)
  const materialExistente = buscarMaterialExistente(libros, datos)

  let material: Libro

  if (materialExistente) {
    material = {
      ...materialExistente,
      autores: combinarAutores(
        materialExistente.autores ?? [],
        obtenerAutores(datos),
      ),
      ejemplares: [
        ...(materialExistente.ejemplares ?? []),
        ...ejemplaresNuevos,
      ],
      fechaActualizacion: new Date().toISOString(),
    }

    guardarStorage(
      CLAVE_LIBROS,
      libros.map((libro) =>
        libro.id === material.id ? material : libro,
      ),
    )
  } else {
    material = crearLibroDesdeDonacion(datos, ejemplaresNuevos)

    guardarStorage(CLAVE_LIBROS, [
      ...libros,
      material,
    ])
  }

  const donacion: Donacion = {
    ...datos,
    id: Date.now(),
    idMaterial: material.id,
    codigosEjemplares: ejemplaresNuevos.map(
      (ejemplar) => ejemplar.codigo,
    ),
    fechaRegistro: new Date().toISOString(),
  }

  guardarStorage(CLAVE_DONACIONES, [
    donacion,
    ...obtenerDonaciones(),
  ])

  window.dispatchEvent(
    new Event('biblioteca:libros-actualizados'),
  )

  return donacion
}

export function actualizarDonacion(
  id: number,
  datos: DatosDonacion,
): Donacion {
  validarDatosDonacion(datos)

  const donaciones = obtenerDonaciones()

  const donacionExistente = donaciones.find(
    (donacion) => donacion.id === id,
  )

  if (!donacionExistente) {
    throw new Error(
      'No se encontró la donación que deseas actualizar.',
    )
  }

  const libros = obtenerLibrosDonaciones()

  const materialExistente = libros.find(
    (libro) => libro.id === donacionExistente.idMaterial,
  )

  if (!materialExistente) {
    throw new Error(
      'No se encontró el material asociado a esta donación.',
    )
  }

  const materialActualizado: Libro = {
    ...materialExistente,
    titulo: datos.nombreLibro.trim(),
    autores: obtenerAutores(datos),
    tipoMaterial: datos.tipoMaterial,
    clasificacion: datos.asignacionArea.trim(),
    editorial: datos.editorial.trim() || datos.editorial2.trim(),
    anioPublicacion:
      Number(datos.anio) || materialExistente.anioPublicacion,
    isbn: datos.isbn.trim() || undefined,
    descripcion: datos.descripcion.trim(),
    claveInterna: datos.clave.trim(),
    areaConocimiento:
      datos.subarea.trim() || datos.asignacionArea.trim(),
    ubicacion: obtenerUbicacion(datos),
    fechaActualizacion: new Date().toISOString(),
  }

  const donacionActualizada: Donacion = {
    ...donacionExistente,
    ...datos,
    id: donacionExistente.id,
    idMaterial: donacionExistente.idMaterial,
    codigosEjemplares: donacionExistente.codigosEjemplares,
    fechaRegistro: donacionExistente.fechaRegistro,
  }

  guardarStorage(
    CLAVE_LIBROS,
    libros.map((libro) =>
      libro.id === materialActualizado.id
        ? materialActualizado
        : libro,
    ),
  )

  guardarStorage(
    CLAVE_DONACIONES,
    donaciones.map((donacion) =>
      donacion.id === id ? donacionActualizada : donacion,
    ),
  )

  window.dispatchEvent(
    new Event('biblioteca:libros-actualizados'),
  )

  return donacionActualizada
}
