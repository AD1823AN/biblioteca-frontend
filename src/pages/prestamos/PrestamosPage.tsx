
import { useEffect, useRef, useState } from 'react'

import type { Libro } from '../../types/libros.types'
import type { Usuario } from '../../types/usuarios.types'
import type { Prestamo } from '../../types/prestamos.types'

import { librosMock } from '../../services/mocks/libros.mock'
import { usuariosMock } from '../../services/mocks/usuarios.mock'
import { prestamosMock } from '../../services/mocks/prestamos.mock'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import PrestamoForm from './components/PrestamoForm'
import PrestamosTable from './components/PrestamosTable'
import PrestamoDetails from './components/PrestamoDetails'
import HistorialPrestamos from './components/HistorialPrestamos'
import ReportePrestamos from '../prestamos/components/ReportePrestamos'

type Pestana = 'registrar' | 'activos' | 'historial' | 'reporte'

type TipoNotificacion = 'exito' | 'error' | 'aviso'

type VistaIndicador =
  | 'activos'
  | 'registrados'
  | 'disponibles'
  | 'total'
  | null

interface AlertaPrestamo {
  type: AlertType
  title: string
  message: string
}

const CLAVE_LIBROS = 'biblioteca_libros'
const CLAVE_USUARIOS = 'biblioteca_usuarios'
const CLAVE_PRESTAMOS = 'biblioteca_prestamos'

function obtenerFechaLocal(): string {
  const fecha = new Date()

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function leerLibros(): Libro[] {
  try {
    const guardados = localStorage.getItem(CLAVE_LIBROS)

    if (!guardados) {
      return librosMock.map((libro) => ({
        ...libro,
        ejemplares: libro.ejemplares ?? [],
        historialPrestamos: libro.historialPrestamos ?? [],
      }))
    }

    const libros = JSON.parse(guardados) as Libro[]

    return libros.map((libro) => ({
      ...libro,
      ejemplares: libro.ejemplares ?? [],
      historialPrestamos: libro.historialPrestamos ?? [],
    }))
  } catch (error) {
    console.error('Error al leer los materiales:', error)
    return librosMock
  }
}

function leerUsuarios(): Usuario[] {
  try {
    const guardados = localStorage.getItem(CLAVE_USUARIOS)

    if (!guardados) return usuariosMock

    return JSON.parse(guardados) as Usuario[]
  } catch (error) {
    console.error('Error al leer los usuarios:', error)
    return usuariosMock
  }
}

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

function buscarPrestamoVencido(
  usuarioId: number,
  prestamos: Prestamo[],
): Prestamo | undefined {
  const hoy = obtenerFechaLocal()

  return prestamos.find((prestamo) => {
    const perteneceAlUsuario =
      prestamo.usuario.id === usuarioId

    const siguePendiente =
      prestamo.estado === 'Prestado' ||
      prestamo.estado === 'Vencido'

    const noSeHaDevuelto =
      !prestamo.fechaDevolucionReal

    const estaVencido =
      prestamo.estado === 'Vencido' ||
      (
        prestamo.estado === 'Prestado' &&
        prestamo.fechaDevolucionEsperada < hoy
      )

    return (
      perteneceAlUsuario &&
      siguePendiente &&
      noSeHaDevuelto &&
      estaVencido
    )
  })
}

export default function PrestamosPage() {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeVisualizar =
    esAdmin || tienePermiso('prestamos', 'visualizar')

  const puedeRegistrar =
    esAdmin || tienePermiso('prestamos', 'registrar')

  const puedeEditar =
    esAdmin || tienePermiso('prestamos', 'editar')

  const puedeRegistrarDevolucion =
    esAdmin || tienePermiso('devoluciones', 'registrar')

  const [libros, setLibros] = useState<Libro[]>(leerLibros)
  const [usuarios] = useState<Usuario[]>(leerUsuarios)
  const [prestamos, setPrestamos] = useState<Prestamo[]>(leerPrestamos)

  const [pestana, setPestana] = useState<Pestana>('registrar')

  const [vistaIndicador, setVistaIndicador] =
    useState<VistaIndicador>(null)

  const [prestamoSeleccionado, setPrestamoSeleccionado] =
    useState<Prestamo | null>(null)

  const [prestamoEnEdicion, setPrestamoEnEdicion] =
    useState<Prestamo | null>(null)

  const [alertaPrestamo, setAlertaPrestamo] =
    useState<AlertaPrestamo | null>(null)

  const [prestamoPorDevolver, setPrestamoPorDevolver] =
    useState<Prestamo | null>(null)

  const primerRenderLibros = useRef(true)
  const primerRenderPrestamos = useRef(true)

  const {
    mostrarNotificacion: registrarNotificacion,
  } = useNotificaciones()

  // Evita escribir los datos en localStorage al cargar la página.
  // Solo guarda cuando cambia la información después de una operación.
  useEffect(() => {
    if (primerRenderLibros.current) {
      primerRenderLibros.current = false
      return
    }

    localStorage.setItem(CLAVE_LIBROS, JSON.stringify(libros))
  }, [libros])

  useEffect(() => {
    if (primerRenderPrestamos.current) {
      primerRenderPrestamos.current = false
      return
    }

    localStorage.setItem(CLAVE_PRESTAMOS, JSON.stringify(prestamos))

    window.dispatchEvent(
      new Event('biblioteca:prestamos-actualizados'),
    )
  }, [prestamos])

  function mostrarNotificacion(
    tipo: TipoNotificacion,
    mensaje: string,
  ) {
    const configuracion = {
      exito: {
        type: 'success' as const,
        title: 'Operación exitosa',
        tipoSonido: 'success' as const,
      },
      error: {
        type: 'error' as const,
        title: 'No se pudo completar la operación',
        tipoSonido: 'error' as const,
      },
      aviso: {
        type: 'warning' as const,
        title: 'Aviso',
        tipoSonido: 'warning' as const,
      },
    }

    const alerta = configuracion[tipo]

    setAlertaPrestamo({
      type: alerta.type,
      title: alerta.title,
      message: mensaje,
    })

    registrarNotificacion(
      {
        tipo: alerta.tipoSonido,
        titulo: alerta.title,
        mensaje,
      },
      {
        mostrarAviso: false,
      },
    )
  }

  function mostrarAccesoDenegado(mensaje: string) {
    mostrarNotificacion('aviso', mensaje)
  }

  // Cierra formularios y confirmaciones si se retiran permisos.
  useEffect(() => {
    if (!puedeVisualizar) {
      setPrestamoEnEdicion(null)
      setPrestamoSeleccionado(null)
      setPrestamoPorDevolver(null)
      setVistaIndicador(null)
      return
    }

    if (prestamoEnEdicion && !puedeEditar) {
      setPrestamoEnEdicion(null)
      setPestana('activos')

      mostrarAccesoDenegado(
        'Ya no tienes autorización para editar préstamos.',
      )
    }

    if (!prestamoEnEdicion && !puedeRegistrar && pestana === 'registrar') {
      setPestana('activos')
    }

    if (prestamoPorDevolver && !puedeRegistrarDevolucion) {
      setPrestamoPorDevolver(null)

      mostrarAccesoDenegado(
        'Ya no tienes autorización para registrar devoluciones.',
      )
    }
  }, [
    puedeVisualizar,
    puedeRegistrar,
    puedeEditar,
    puedeRegistrarDevolucion,
    prestamoEnEdicion,
    prestamoPorDevolver,
    pestana,
  ])

  const registrarPrestamo = (
    datos: Omit<Prestamo, 'id' | 'estado'>,
  ): boolean => {
    if (!puedeRegistrar) {
      mostrarAccesoDenegado(
        'No tienes permiso para registrar préstamos. Solicita autorización al administrador.',
      )
      return false
    }

    // Bloqueo obligatorio por préstamo vencido.
    const prestamoVencido = buscarPrestamoVencido(
      datos.usuario.id,
      prestamos,
    )

    if (prestamoVencido) {
      mostrarNotificacion(
        'error',
        `No se puede registrar otro préstamo para ${datos.usuario.nombreCompleto}. Tiene pendiente la devolución de "${prestamoVencido.tituloMaterial}", cuya fecha límite fue ${prestamoVencido.fechaDevolucionEsperada}. Primero debe devolver ese material.`,
      )

      return false
    }

    const material = libros.find(
      (libro) => libro.id === datos.idMaterial,
    )

    if (!material) {
      mostrarNotificacion(
        'error',
        'El material seleccionado no existe en el catálogo.',
      )
      return false
    }

    if (material.estado !== 'Activo') {
      mostrarNotificacion(
        'error',
        'No se pueden prestar materiales inactivos.',
      )
      return false
    }

    if (material.tipoMaterial === 'Informe de residencias') {
      mostrarNotificacion(
        'aviso',
        'Los informes de residencias solamente se pueden consultar dentro de la biblioteca.',
      )
      return false
    }

    if (
      datos.usuario.tipoUsuario === 'Visitante' &&
      datos.salidaVisitanteAutorizada &&
      !datos.responsableAutorizacionSalida?.trim()
    ) {
      mostrarNotificacion(
        'error',
        'No se puede registrar la salida de un visitante sin identificar a la encargada que la autoriza.',
      )
      return false
    }

    if (
      datos.usuario.tipoUsuario === 'Visitante' &&
      !datos.salidaVisitanteAutorizada &&
      (
        datos.tipoPrestamo !== 'Préstamo en sala' ||
        datos.fechaDevolucionEsperada !== datos.fechaPrestamo
      )
    ) {
      mostrarNotificacion(
        'error',
        'El préstamo de un visitante sin autorización debe ser en sala y devolverse el mismo día.',
      )
      return false
    }

    if (
      datos.tipoPrestamo === 'Préstamo en sala' &&
      datos.fechaDevolucionEsperada !== datos.fechaPrestamo
    ) {
      mostrarNotificacion(
        'error',
        'Los préstamos en sala deben devolverse el mismo día en que se registran.',
      )
      return false
    }

    if (datos.fechaDevolucionEsperada < datos.fechaPrestamo) {
      mostrarNotificacion(
        'error',
        'La fecha de devolución no puede ser anterior a la fecha del préstamo.',
      )
      return false
    }

    const ejemplaresMaterial = material.ejemplares ?? []

    let ejemplarValidado = false

    if (ejemplaresMaterial.length > 0) {
      const ejemplar = ejemplaresMaterial.find(
        (item) =>
          item.id === datos.idEjemplar &&
          item.estado === 'Disponible',
      )

      if (!ejemplar) {
        mostrarNotificacion(
          'error',
          'El ejemplar seleccionado ya no está disponible. Selecciona otro.',
        )
        return false
      }

      ejemplarValidado = true
    } else {
      datos = {
        ...datos,
        idEjemplar: undefined,
        codigoEjemplar: undefined,
      }
    }

    const nuevoPrestamo: Prestamo = {
      ...datos,
      id: Date.now(),
      estado: 'Prestado',
    }

    const librosActualizados = libros.map((libro) => {
      if (libro.id !== material.id || !ejemplarValidado) {
        return libro
      }

      return {
        ...libro,
        ejemplares: (libro.ejemplares ?? []).map((ejemplar) =>
          ejemplar.id === datos.idEjemplar
            ? { ...ejemplar, estado: 'Prestado' as const }
            : ejemplar,
        ),
      }
    })

    setLibros(librosActualizados)
    setPrestamos((actuales) => [nuevoPrestamo, ...actuales])
    setPestana('activos')
    setVistaIndicador(null)

    mostrarNotificacion(
      'exito',
      `El préstamo de "${material.titulo}" se registró correctamente.`,
    )

    return true
  }

  const iniciarEdicion = (prestamo: Prestamo) => {
    if (!puedeEditar) {
      mostrarAccesoDenegado(
        'No tienes permiso para editar préstamos. Solicita autorización al administrador.',
      )
      return
    }

    setPrestamoEnEdicion(prestamo)
    setPrestamoSeleccionado(null)
    setPrestamoPorDevolver(null)
    setVistaIndicador(null)
    setPestana('registrar')
  }

  const cancelarEdicion = () => {
    setPrestamoEnEdicion(null)
    setVistaIndicador(null)
    setPestana('activos')
  }

  const actualizarPrestamo = (
    datos: Omit<Prestamo, 'id' | 'estado'>,
  ): boolean => {
    if (!puedeEditar) {
      mostrarAccesoDenegado(
        'No tienes permiso para modificar préstamos.',
      )
      return false
    }

    if (!prestamoEnEdicion) return false

    const original = prestamos.find(
      (prestamo) => prestamo.id === prestamoEnEdicion.id,
    )

    if (!original) {
      mostrarNotificacion(
        'error',
        'No se encontró el préstamo que deseas editar.',
      )
      return false
    }

    const materialNuevo = libros.find(
      (libro) => libro.id === datos.idMaterial,
    )

    if (!materialNuevo) {
      mostrarNotificacion(
        'error',
        'El material seleccionado ya no existe en el catálogo.',
      )
      return false
    }

    const esMismoMaterial =
      materialNuevo.id === original.idMaterial

    if (materialNuevo.estado !== 'Activo' && !esMismoMaterial) {
      mostrarNotificacion(
        'error',
        'No puedes cambiar el préstamo a un material inactivo.',
      )
      return false
    }

    if (
      materialNuevo.tipoMaterial === 'Informe de residencias' &&
      !esMismoMaterial
    ) {
      mostrarNotificacion(
        'aviso',
        'Los informes de residencias solamente se pueden consultar dentro de la biblioteca.',
      )
      return false
    }

    if (
      datos.usuario.tipoUsuario === 'Visitante' &&
      datos.salidaVisitanteAutorizada &&
      !datos.responsableAutorizacionSalida?.trim()
    ) {
      mostrarNotificacion(
        'error',
        'Debes indicar quién autoriza la salida del material para el visitante.',
      )
      return false
    }

    if (
      datos.usuario.tipoUsuario === 'Visitante' &&
      !datos.salidaVisitanteAutorizada &&
      (
        datos.tipoPrestamo !== 'Préstamo en sala' ||
        datos.fechaDevolucionEsperada !== datos.fechaPrestamo
      )
    ) {
      mostrarNotificacion(
        'error',
        'El préstamo de un visitante sin autorización debe ser en sala y devolverse el mismo día.',
      )
      return false
    }

    if (
      datos.tipoPrestamo === 'Préstamo en sala' &&
      datos.fechaDevolucionEsperada !== datos.fechaPrestamo
    ) {
      mostrarNotificacion(
        'error',
        'Los préstamos en sala deben devolverse el mismo día en que se registran.',
      )
      return false
    }

    if (datos.fechaDevolucionEsperada < datos.fechaPrestamo) {
      mostrarNotificacion(
        'error',
        'La fecha de devolución no puede ser anterior a la fecha del préstamo.',
      )
      return false
    }

    const prestamoActivo =
      original.estado === 'Prestado' ||
      original.estado === 'Vencido'

    const cambioEjemplar =
      original.idMaterial !== datos.idMaterial ||
      original.idEjemplar !== datos.idEjemplar

    if (
      prestamoActivo &&
      cambioEjemplar &&
      datos.idEjemplar !== undefined
    ) {
      const ejemplarNuevo = (materialNuevo.ejemplares ?? []).find(
        (ejemplar) => ejemplar.id === datos.idEjemplar,
      )

      if (!ejemplarNuevo || ejemplarNuevo.estado !== 'Disponible') {
        mostrarNotificacion(
          'error',
          'El ejemplar seleccionado ya no está disponible.',
        )
        return false
      }
    }

    const prestamoActualizado: Prestamo = {
      ...original,
      ...datos,
      id: original.id,
      estado: original.estado,
    }

    if (prestamoActivo && cambioEjemplar) {
      setLibros((actuales) =>
        actuales.map((libro) => {
          let ejemplares = libro.ejemplares ?? []

          if (libro.id === original.idMaterial) {
            ejemplares = ejemplares.map((ejemplar) =>
              ejemplar.id === original.idEjemplar
                ? {
                    ...ejemplar,
                    estado: 'Disponible' as const,
                  }
                : ejemplar,
            )
          }

          if (
            libro.id === datos.idMaterial &&
            datos.idEjemplar !== undefined
          ) {
            ejemplares = ejemplares.map((ejemplar) =>
              ejemplar.id === datos.idEjemplar
                ? {
                    ...ejemplar,
                    estado: 'Prestado' as const,
                  }
                : ejemplar,
            )
          }

          return {
            ...libro,
            ejemplares,
          }
        }),
      )
    }

    setPrestamos((actuales) =>
      actuales.map((prestamo) =>
        prestamo.id === original.id
          ? prestamoActualizado
          : prestamo,
      ),
    )

    setPrestamoEnEdicion(null)
    setPrestamoSeleccionado(null)
    setVistaIndicador(null)

    setPestana(
      prestamoActivo ? 'activos' : 'historial',
    )

    mostrarNotificacion(
      'exito',
      `El préstamo de "${datos.tituloMaterial}" se actualizó correctamente.`,
    )

    return true
  }

  const solicitarDevolucion = (prestamo: Prestamo) => {
    if (!puedeRegistrarDevolucion) {
      mostrarAccesoDenegado(
        'No tienes permiso para registrar devoluciones. Solicita autorización al administrador.',
      )
      return
    }

    setPrestamoPorDevolver(prestamo)
  }

  const confirmarDevolucion = () => {
    if (!puedeRegistrarDevolucion) {
      setPrestamoPorDevolver(null)

      mostrarAccesoDenegado(
        'No tienes permiso para confirmar devoluciones.',
      )
      return
    }

    if (!prestamoPorDevolver) return

    const prestamo = prestamoPorDevolver
    const fechaActual = obtenerFechaLocal()

    const prestamosActualizados = prestamos.map((item) =>
      item.id === prestamo.id
        ? {
            ...item,
            estado: 'Devuelto' as const,
            fechaDevolucionReal: fechaActual,
          }
        : item,
    )

    const librosActualizados = libros.map((libro) => ({
      ...libro,
      ejemplares: (libro.ejemplares ?? []).map((ejemplar) =>
        prestamo.idMaterial === libro.id &&
        prestamo.idEjemplar !== undefined &&
        ejemplar.id === prestamo.idEjemplar
          ? {
              ...ejemplar,
              estado: 'Disponible' as const,
            }
          : ejemplar,
      ),
    }))

    setPrestamos(prestamosActualizados)
    setLibros(librosActualizados)

    setPrestamoSeleccionado(null)
    setPrestamoPorDevolver(null)

    mostrarNotificacion(
      'exito',
      `La devolución de "${prestamo.tituloMaterial}" se registró correctamente.`,
    )
  }

  const cancelarDevolucion = () => {
    setPrestamoPorDevolver(null)
  }

  const prestamosActivos = prestamos.filter(
    (prestamo) =>
      prestamo.estado === 'Prestado' ||
      prestamo.estado === 'Vencido',
  )

  const prestamosHistorial = prestamos.filter(
    (prestamo) =>
      prestamo.estado === 'Devuelto' ||
      prestamo.estado === 'Cancelado' ||
      prestamo.estado === 'Vencido',
  )

  const totalEjemplares = libros.reduce(
    (total, libro) => total + (libro.ejemplares ?? []).length,
    0,
  )

  const totalDisponibles = libros.reduce(
    (total, libro) =>
      total +
      (libro.ejemplares ?? []).filter(
        (ejemplar) => ejemplar.estado === 'Disponible',
      ).length,
    0,
  )

  const todosLosEjemplares = libros.flatMap((libro) =>
    (libro.ejemplares ?? []).map((ejemplar) => ({
      ...ejemplar,
      tituloLibro: libro.titulo,
      idLibro: libro.id,
    })),
  )

  const ejemplaresDisponibles = todosLosEjemplares.filter(
    (ejemplar) => ejemplar.estado === 'Disponible',
  )

  if (!puedeVisualizar) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FCE9E6] text-3xl text-[#98483F]">
            !
          </div>

          <h2 className="text-xl font-bold text-[#263B30]">
            Acceso restringido
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#66736A]">
            No tienes autorización para consultar el módulo de
            Préstamos. Solicita al administrador que habilite este
            permiso en tu cuenta.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* INDICADORES */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <button
          type="button"
          onClick={() => setVistaIndicador('activos')}
          aria-pressed={vistaIndicador === 'activos'}
          className={`rounded-2xl border p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            vistaIndicador === 'activos'
              ? 'border-[#315783] bg-[#C4D9F1] ring-2 ring-[#315783]/20'
              : 'border-[#AFC9E7] bg-[#C4D9F1] hover:border-[#789FCB] hover:bg-[#B8D1EC]'
          }`}
        >
          <p className="text-sm font-semibold text-[#315783]">
            Préstamos activos
          </p>
          <p className="mt-1 text-3xl font-bold text-[#24466D]">
            {prestamosActivos.length}
          </p>
          <p className="mt-1 text-sm text-[#42658D]">
            Préstamos pendientes
          </p>
        </button>

        <button
          type="button"
          onClick={() => setVistaIndicador('registrados')}
          aria-pressed={vistaIndicador === 'registrados'}
          className={`rounded-2xl border p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            vistaIndicador === 'registrados'
              ? 'border-[#64427E] bg-[#DCC8EB] ring-2 ring-[#64427E]/20'
              : 'border-[#C9AEDF] bg-[#DCC8EB] hover:border-[#A987C4] hover:bg-[#D2B9E4]'
          }`}
        >
          <p className="text-sm font-semibold text-[#64427E]">
            Préstamos registrados
          </p>
          <p className="mt-1 text-3xl font-bold text-[#56366F]">
            {prestamos.length}
          </p>
          <p className="mt-1 text-sm text-[#76558F]">
            Movimientos registrados
          </p>
        </button>

        <button
          type="button"
          onClick={() => setVistaIndicador('disponibles')}
          aria-pressed={vistaIndicador === 'disponibles'}
          className={`rounded-2xl border p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            vistaIndicador === 'disponibles'
              ? 'border-[#285C38] bg-[#C5E5C7] ring-2 ring-[#285C38]/20'
              : 'border-[#A8D3AC] bg-[#C5E5C7] hover:border-[#78B782] hover:bg-[#B7DDBA]'
          }`}
        >
          <p className="text-sm font-semibold text-[#285C38]">
            Ejemplares disponibles
          </p>
          <p className="mt-1 text-3xl font-bold text-[#214D30]">
            {totalDisponibles}
          </p>
          <p className="mt-1 text-sm text-[#426E4B]">
            Listos para préstamo
          </p>
        </button>

        <button
          type="button"
          onClick={() => setVistaIndicador('total')}
          aria-pressed={vistaIndicador === 'total'}
          className={`rounded-2xl border p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            vistaIndicador === 'total'
              ? 'border-[#785316] bg-[#F0D99B] ring-2 ring-[#785316]/20'
              : 'border-[#DFC77F] bg-[#F0D99B] hover:border-[#CBAE58] hover:bg-[#EBD18A]'
          }`}
        >
          <p className="text-sm font-semibold text-[#785316]">
            Total de ejemplares
          </p>
          <p className="mt-1 text-3xl font-bold text-[#684710]">
            {totalEjemplares}
          </p>
          <p className="mt-1 text-sm text-[#927039]">
            Ejemplares registrados
          </p>
        </button>
      </div>

      {/* RESULTADOS DE INDICADORES */}
      {vistaIndicador !== null && (
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                {vistaIndicador === 'activos'
                  ? 'Préstamos activos'
                  : vistaIndicador === 'registrados'
                    ? 'Todos los préstamos registrados'
                    : vistaIndicador === 'disponibles'
                      ? 'Ejemplares disponibles'
                      : 'Todos los ejemplares'}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {vistaIndicador === 'activos'
                  ? `${prestamosActivos.length} préstamos pendientes`
                  : vistaIndicador === 'registrados'
                    ? `${prestamos.length} préstamos registrados`
                    : vistaIndicador === 'disponibles'
                      ? `${ejemplaresDisponibles.length} ejemplares disponibles`
                      : `${todosLosEjemplares.length} ejemplares en el catálogo`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setVistaIndicador(null)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Volver a las pestañas
            </button>
          </div>

          {vistaIndicador === 'activos' && (
            <PrestamosTable
              prestamos={prestamosActivos}
              onConsultar={setPrestamoSeleccionado}
              onDevolver={solicitarDevolucion}
              onEditar={iniciarEdicion}
            />
          )}

          {vistaIndicador === 'registrados' && (
            <HistorialPrestamos
              prestamos={prestamos}
              onConsultar={setPrestamoSeleccionado}
              onEditar={iniciarEdicion}
            />
          )}

          {vistaIndicador === 'disponibles' && (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              {ejemplaresDisponibles.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                  No hay ejemplares disponibles en este momento.
                </p>
              ) : (
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                      <th className="px-4 py-3 font-semibold">Material</th>
                      <th className="px-4 py-3 font-semibold">Código</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                      <th className="px-4 py-3 font-semibold">Ubicación</th>
                    </tr>
                  </thead>

                  <tbody>
                    {ejemplaresDisponibles.map((ejemplar) => (
                      <tr
                        key={`${ejemplar.idLibro}-${ejemplar.id}`}
                        className="border-b border-gray-100 hover:bg-green-50"
                      >
                        <td className="px-4 py-3 font-medium text-gray-800">
                          {ejemplar.tituloLibro}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {ejemplar.codigo}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            {ejemplar.estado}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          Pasillo {ejemplar.ubicacion.pasillo},
                          {' '}estante {ejemplar.ubicacion.estante},
                          {' '}nivel {ejemplar.ubicacion.nivel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {vistaIndicador === 'total' && (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              {todosLosEjemplares.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                  No hay ejemplares registrados en el catálogo.
                </p>
              ) : (
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                      <th className="px-4 py-3 font-semibold">Material</th>
                      <th className="px-4 py-3 font-semibold">Código</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                      <th className="px-4 py-3 font-semibold">Ubicación</th>
                      <th className="px-4 py-3 font-semibold">Fecha de registro</th>
                    </tr>
                  </thead>

                  <tbody>
                    {todosLosEjemplares.map((ejemplar) => (
                      <tr
                        key={`${ejemplar.idLibro}-${ejemplar.id}`}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 font-medium text-gray-800">
                          {ejemplar.tituloLibro}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {ejemplar.codigo}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              ejemplar.estado === 'Disponible'
                                ? 'bg-green-100 text-green-700'
                                : ejemplar.estado === 'Prestado'
                                  ? 'bg-blue-100 text-blue-700'
                                  : ejemplar.estado === 'En reparación'
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {ejemplar.estado}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          Pasillo {ejemplar.ubicacion.pasillo},
                          {' '}estante {ejemplar.ubicacion.estante},
                          {' '}nivel {ejemplar.ubicacion.nivel}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {ejemplar.fechaRegistro}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      )}

      {/* PESTAÑAS */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200">
        {(puedeRegistrar || (prestamoEnEdicion && puedeEditar)) && (
          <button
            type="button"
            onClick={() => {
              if (prestamoEnEdicion) {
                cancelarEdicion()
                return
              }

              if (!puedeRegistrar) {
                mostrarAccesoDenegado(
                  'No tienes permiso para registrar préstamos.',
                )
                return
              }

              setPestana('registrar')
              setVistaIndicador(null)
            }}
            className={`border-b-2 px-4 py-3 text-sm font-medium ${
              pestana === 'registrar' && vistaIndicador === null
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {prestamoEnEdicion ? 'Editar préstamo' : 'Registrar préstamo'}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            cancelarEdicion()
            setPestana('activos')
          }}
          className={`border-b-2 px-4 py-3 text-sm font-medium ${
            pestana === 'activos' && vistaIndicador === null
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Préstamos activos ({prestamosActivos.length})
        </button>

        <button
          type="button"
          onClick={() => {
            cancelarEdicion()
            setPestana('historial')
          }}
          className={`border-b-2 px-4 py-3 text-sm font-medium ${
            pestana === 'historial' && vistaIndicador === null
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Historial ({prestamosHistorial.length})
        </button>

        <button
          type="button"
          onClick={() => {
            cancelarEdicion()
            setPestana('reporte')
          }}
          className={`border-b-2 px-4 py-3 text-sm font-medium ${
            pestana === 'reporte' && vistaIndicador === null
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Reporte general
        </button>
      </div>

      {/* CONTENIDO DE PESTAÑAS */}
      {vistaIndicador === null && (
        <>
          {pestana === 'registrar' && (
            <>
              {prestamoEnEdicion && puedeEditar ? (
                <PrestamoForm
                  usuarios={usuarios}
                  libros={libros}
                  prestamoInicial={prestamoEnEdicion}
                  onSubmit={actualizarPrestamo}
                  onCancelarEdicion={cancelarEdicion}
                  onError={(mensaje) =>
                    mostrarNotificacion('error', mensaje)
                  }
                />
              ) : puedeRegistrar ? (
                <PrestamoForm
                  usuarios={usuarios}
                  libros={libros}
                  prestamoInicial={null}
                  onSubmit={registrarPrestamo}
                  onCancelarEdicion={cancelarEdicion}
                  onError={(mensaje) =>
                    mostrarNotificacion('error', mensaje)
                  }
                />
              ) : null}
            </>
          )}

          {pestana === 'activos' && (
            <PrestamosTable
              prestamos={prestamosActivos}
              onConsultar={setPrestamoSeleccionado}
              onDevolver={solicitarDevolucion}
              onEditar={iniciarEdicion}
            />
          )}

          {pestana === 'historial' && (
            <HistorialPrestamos
              prestamos={prestamosHistorial}
              onConsultar={setPrestamoSeleccionado}
              onEditar={iniciarEdicion}
            />
          )}

          {pestana === 'reporte' && (
            <ReportePrestamos prestamos={prestamos} />
          )}
        </>
      )}

      <PrestamoDetails
        prestamo={prestamoSeleccionado}
        onCerrar={() => setPrestamoSeleccionado(null)}
      />

      {/* CONFIRMACIÓN DE DEVOLUCIÓN */}
      {prestamoPorDevolver && puedeRegistrarDevolucion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={cancelarDevolucion}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion-devolucion"
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl"
            onClick={(evento) => evento.stopPropagation()}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
                ✓
              </div>

              <div>
                <h2
                  id="titulo-confirmacion-devolucion"
                  className="text-lg font-bold text-gray-800"
                >
                  Confirmar devolución
                </h2>

                <p className="text-sm text-gray-500">
                  Revisa los datos antes de continuar.
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600">
              ¿Deseas registrar la devolución de este material?
            </p>

            <div className="my-5 space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-sm">
              <p className="font-semibold text-gray-800">
                {prestamoPorDevolver.tituloMaterial}
              </p>

              <p className="text-sm text-gray-600">
                <strong>Usuario:</strong>{' '}
                {prestamoPorDevolver.usuario.nombreCompleto}
              </p>

              <p className="text-sm text-gray-600">
                <strong>Matrícula:</strong>{' '}
                {prestamoPorDevolver.usuario.matricula}
              </p>

              <p className="text-sm text-gray-600">
                <strong>Ejemplar:</strong>{' '}
                {prestamoPorDevolver.codigoEjemplar ||
                  'Sin ejemplar registrado'}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelarDevolucion}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarDevolucion}
                className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
              >
                Confirmar devolución
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE NOTIFICACIONES */}
      {alertaPrestamo && (
        <AlertMessage
          type={alertaPrestamo.type}
          title={alertaPrestamo.title}
          message={alertaPrestamo.message}
          onClose={() => setAlertaPrestamo(null)}
        />
      )}
    </div>
  )
}
