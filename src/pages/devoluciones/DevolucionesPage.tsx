
import { useEffect, useMemo, useState } from 'react'

import type { Prestamo } from '../../types/prestamos.types'
import type { Libro } from '../../types/libros.types'
import type {
  Devolucion,
  Renovacion,
} from '../../types/devoluciones.types'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import DevolucionForm from './components/DevolucionForm'
import RenovacionForm from './components/RenovacionForm'
import DevolucionesTable from './components/DevolucionesTable'
import HistorialDevoluciones from './components/HistorialDevoluciones'

type Vista = 'devoluciones' | 'renovaciones' | 'historial'
type FiltroFecha = 'todos' | 'vencidos' | 'hoy' | 'proximos'

interface Alerta {
  tipo: AlertType
  titulo: string
  mensaje: string
}

function cargarDatos<T>(clave: string): T[] {
  try {
    const datos = localStorage.getItem(clave)
    return datos ? (JSON.parse(datos) as T[]) : []
  } catch {
    return []
  }
}

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number)
  const resultado = new Date(anio, mes - 1, dia)
  resultado.setDate(resultado.getDate() + dias)

  const nuevoAnio = resultado.getFullYear()
  const nuevoMes = String(resultado.getMonth() + 1).padStart(2, '0')
  const nuevoDia = String(resultado.getDate()).padStart(2, '0')

  return `${nuevoAnio}-${nuevoMes}-${nuevoDia}`
}

function formatearFecha(fecha: string): string {
  if (!fecha) return 'Sin fecha'

  const [anio, mes, dia] = fecha.split('-')

  if (!anio || !mes || !dia) return fecha

  return `${dia}/${mes}/${anio}`
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function obtenerClasificacion(
  prestamo: Prestamo,
  hoy: string,
): FiltroFecha | null {
  if (
    prestamo.estado !== 'Prestado' &&
    prestamo.estado !== 'Vencido'
  ) {
    return null
  }

  const fechaLimite = prestamo.fechaDevolucionEsperada

  if (fechaLimite < hoy) return 'vencidos'
  if (fechaLimite === hoy) return 'hoy'
  if (fechaLimite <= sumarDias(hoy, 7)) return 'proximos'

  return null
}

function obtenerEtiqueta(
  prestamo: Prestamo,
  hoy: string,
): { texto: string; color: string } {
  const clasificacion = obtenerClasificacion(prestamo, hoy)

  if (clasificacion === 'vencidos') {
    return {
      texto: 'Vencido',
      color: 'bg-red-100 text-red-700',
    }
  }

  if (clasificacion === 'hoy') {
    return {
      texto: 'Vence hoy',
      color: 'bg-amber-100 text-amber-800',
    }
  }

  if (clasificacion === 'proximos') {
    return {
      texto: 'Próximo a vencer',
      color: 'bg-blue-100 text-blue-700',
    }
  }

  return {
    texto: 'Préstamo activo',
    color: 'bg-green-100 text-green-700',
  }
}

export default function DevolucionesPage() {
  const { mostrarNotificacion: registrarNotificacion } =
    useNotificaciones()

  const { esAdmin, tienePermiso } = useAuth()

  const puedeVisualizar =
    esAdmin || tienePermiso('devoluciones', 'visualizar')

  const puedeRegistrar =
    esAdmin || tienePermiso('devoluciones', 'registrar')

  const [prestamos, setPrestamos] = useState<Prestamo[]>(() =>
    cargarDatos<Prestamo>('biblioteca_prestamos'),
  )

  const [libros, setLibros] = useState<Libro[]>(() =>
    cargarDatos<Libro>('biblioteca_libros'),
  )

  const [devoluciones, setDevoluciones] = useState<Devolucion[]>(() =>
    cargarDatos<Devolucion>('biblioteca_devoluciones'),
  )

  const [renovaciones, setRenovaciones] = useState<Renovacion[]>(() =>
    cargarDatos<Renovacion>('biblioteca_renovaciones'),
  )

  const [prestamoSeleccionado, setPrestamoSeleccionado] =
    useState<Prestamo | null>(null)

  const [modo, setModo] = useState<'devolver' | 'renovar' | null>(null)
  const [vista, setVista] = useState<Vista>('devoluciones')
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('todos')
  const [busqueda, setBusqueda] = useState('')
  const [alerta, setAlerta] = useState<Alerta | null>(null)

  const hoy = obtenerFechaLocal()

  // Cerrar formularios si se retira el permiso de registro.
  useEffect(() => {
    if (!puedeRegistrar) {
      setModo(null)
      setPrestamoSeleccionado(null)
    }
  }, [puedeRegistrar])

  // Persistencia de préstamos.
  useEffect(() => {
    localStorage.setItem(
      'biblioteca_prestamos',
      JSON.stringify(prestamos),
    )

    window.dispatchEvent(
      new Event('biblioteca:prestamos-actualizados'),
    )
  }, [prestamos])

  // Persistencia de libros.
  useEffect(() => {
    localStorage.setItem(
      'biblioteca_libros',
      JSON.stringify(libros),
    )
  }, [libros])

  // Persistencia de devoluciones.
  useEffect(() => {
    localStorage.setItem(
      'biblioteca_devoluciones',
      JSON.stringify(devoluciones),
    )
  }, [devoluciones])

  // Persistencia de renovaciones.
  useEffect(() => {
    localStorage.setItem(
      'biblioteca_renovaciones',
      JSON.stringify(renovaciones),
    )
  }, [renovaciones])

  const prestamosPendientes = useMemo(
    () =>
      prestamos.filter(
        (prestamo) =>
          prestamo.estado === 'Prestado' ||
          prestamo.estado === 'Vencido',
      ),
    [prestamos],
  )

  const prestamosVencidos = useMemo(
    () =>
      prestamosPendientes.filter(
        (prestamo) =>
          obtenerClasificacion(prestamo, hoy) === 'vencidos',
      ),
    [prestamosPendientes, hoy],
  )

  const prestamosDeHoy = useMemo(
    () =>
      prestamosPendientes.filter(
        (prestamo) =>
          obtenerClasificacion(prestamo, hoy) === 'hoy',
      ),
    [prestamosPendientes, hoy],
  )

  const prestamosProximos = useMemo(
    () =>
      prestamosPendientes.filter(
        (prestamo) =>
          obtenerClasificacion(prestamo, hoy) === 'proximos',
      ),
    [prestamosPendientes, hoy],
  )

  const prestamosParaRenovar = useMemo(
    () =>
      prestamos.filter(
        (prestamo) =>
          (prestamo.estado === 'Prestado' ||
            prestamo.estado === 'Vencido') &&
          prestamo.usuario.tipoUsuario !== 'Visitante',
      ),
    [prestamos],
  )

  const prestamosVisibles = useMemo(() => {
    let resultado = prestamosPendientes

    if (filtroFecha !== 'todos') {
      resultado = resultado.filter(
        (prestamo) =>
          obtenerClasificacion(prestamo, hoy) === filtroFecha,
      )
    }

    const texto = normalizarTexto(busqueda)

    if (texto) {
      resultado = resultado.filter((prestamo) => {
        const campos = [
          prestamo.usuario.nombreCompleto,
          prestamo.usuario.matricula,
          prestamo.tituloMaterial,
          prestamo.codigoEjemplar ?? '',
        ]

        return campos.some((campo) =>
          normalizarTexto(campo).includes(texto),
        )
      })
    }

    return [...resultado].sort((a, b) =>
      a.fechaDevolucionEsperada.localeCompare(
        b.fechaDevolucionEsperada,
      ),
    )
  }, [prestamosPendientes, filtroFecha, busqueda, hoy])

  const renovacionesVisibles = useMemo(() => {
    const texto = normalizarTexto(busqueda)

    return prestamosParaRenovar
      .filter((prestamo) => {
        if (!texto) return true

        const campos = [
          prestamo.usuario.nombreCompleto,
          prestamo.usuario.matricula,
          prestamo.tituloMaterial,
        ]

        return campos.some((campo) =>
          normalizarTexto(campo).includes(texto),
        )
      })
      .sort((a, b) =>
        a.fechaDevolucionEsperada.localeCompare(
          b.fechaDevolucionEsperada,
        ),
      )
  }, [prestamosParaRenovar, busqueda])

  function mostrarNotificacion(
    tipo: AlertType,
    titulo: string,
    mensaje: string,
  ) {
    setAlerta({ tipo, titulo, mensaje })

    registrarNotificacion(
      {
        tipo,
        titulo,
        mensaje,
      },
      { mostrarAviso: false },
    )
  }

  function validarPermisoRegistro(): boolean {
    if (esAdmin || tienePermiso('devoluciones', 'registrar')) {
      return true
    }

    mostrarNotificacion(
      'error',
      'Acción no autorizada',
      'No tienes permiso para registrar devoluciones ni renovar préstamos. Solicita autorización al administrador.',
    )

    return false
  }

  function cerrarAlerta() {
    setAlerta(null)
  }

  function cerrarFormulario() {
    setPrestamoSeleccionado(null)
    setModo(null)
  }

  function seleccionarPrestamo(
    prestamo: Prestamo,
    accion: 'devolver' | 'renovar',
  ) {
    if (!validarPermisoRegistro()) return

    if (
      accion === 'renovar' &&
      prestamo.usuario.tipoUsuario === 'Visitante'
    ) {
      mostrarNotificacion(
        'error',
        'Renovación no permitida',
        'Los visitantes deben devolver el material en la fecha establecida. La autorización de salida externa no permite renovar el préstamo.',
      )
      return
    }

    if (
      prestamo.estado !== 'Prestado' &&
      prestamo.estado !== 'Vencido'
    ) {
      mostrarNotificacion(
        'error',
        'Préstamo no disponible',
        'Solo se pueden gestionar préstamos activos o vencidos que sigan pendientes de devolución.',
      )
      return
    }

    setPrestamoSeleccionado(prestamo)
    setModo(accion)
  }

  function cambiarVista(nuevaVista: Vista) {
    setVista(nuevaVista)
    setFiltroFecha('todos')
    setBusqueda('')
    cerrarFormulario()
  }

  function filtrarPorFecha(filtro: FiltroFecha) {
    setVista('devoluciones')
    setFiltroFecha(filtro)
    setBusqueda('')
    cerrarFormulario()
  }

  function registrarDevolucion(datos: {
    estadoFisicoDevolucion: 'Bueno' | 'Regular' | 'Dañado'
    responsable: string
    observaciones: string
  }) {
    // Validar permiso antes de modificar cualquier información.
    if (!validarPermisoRegistro()) {
      cerrarFormulario()
      return
    }

    if (!prestamoSeleccionado) return

    const prestamoActual = prestamos.find(
      (prestamo) => prestamo.id === prestamoSeleccionado.id,
    )

    if (
      !prestamoActual ||
      !['Prestado', 'Vencido'].includes(prestamoActual.estado)
    ) {
      mostrarNotificacion(
        'error',
        'No se pudo registrar la devolución',
        'Este préstamo ya no está pendiente de devolución.',
      )
      cerrarFormulario()
      return
    }

    const fechaDevolucion = obtenerFechaLocal()

    const prestamoActualizado: Prestamo = {
      ...prestamoActual,
      estado: 'Devuelto',
      fechaDevolucionReal: fechaDevolucion,
      estadoFisicoDevolucion: datos.estadoFisicoDevolucion,
      contadorRenovaciones:
        prestamoActual.contadorRenovaciones ?? 0,
    }

    setPrestamos((actuales) =>
      actuales.map((prestamo) =>
        prestamo.id === prestamoActual.id
          ? prestamoActualizado
          : prestamo,
      ),
    )

    if (
      prestamoActual.idMaterial !== undefined &&
      prestamoActual.idEjemplar !== undefined
    ) {
      setLibros((actuales) =>
        actuales.map((libro) => {
          if (libro.id !== prestamoActual.idMaterial) return libro

          return {
            ...libro,
            ejemplares: libro.ejemplares.map((ejemplar) =>
              ejemplar.id === prestamoActual.idEjemplar
                ? { ...ejemplar, estado: 'Disponible' as const }
                : ejemplar,
            ),
          }
        }),
      )
    }

    const nuevaDevolucion: Devolucion = {
      id:
        devoluciones.length > 0
          ? Math.max(...devoluciones.map((item) => item.id)) + 1
          : 1,
      idPrestamo: prestamoActual.id,
      nombreUsuario: prestamoActual.usuario.nombreCompleto,
      matricula: prestamoActual.usuario.matricula,
      carreraArea: prestamoActual.usuario.carreraArea,
      tituloMaterial: prestamoActual.tituloMaterial,
      responsable: datos.responsable,
      fechaDevolucion,
      estadoFisicoDevolucion: datos.estadoFisicoDevolucion,
      renovacionesRealizadas:
        prestamoActual.contadorRenovaciones ?? 0,
      observaciones: datos.observaciones,
    }

    setDevoluciones((actuales) => [...actuales, nuevaDevolucion])

    cerrarFormulario()
    setBusqueda('')

    mostrarNotificacion(
      'success',
      'Devolución registrada',
      'La devolución se registró correctamente.',
    )
  }

  function registrarRenovacion(datos: {
    nuevaFechaDevolucion: string
    responsable: string
    observaciones: string
  }) {
    // Validar permiso antes de modificar cualquier información.
    if (!validarPermisoRegistro()) {
      cerrarFormulario()
      return
    }

    if (!prestamoSeleccionado) return

    const prestamoActual = prestamos.find(
      (prestamo) => prestamo.id === prestamoSeleccionado.id,
    )

    if (!prestamoActual) {
      mostrarNotificacion(
        'error',
        'No se pudo renovar el préstamo',
        'No se encontró el préstamo seleccionado.',
      )
      cerrarFormulario()
      return
    }

    if (prestamoActual.usuario.tipoUsuario === 'Visitante') {
      mostrarNotificacion(
        'error',
        'Renovación no permitida',
        'Los visitantes no pueden renovar préstamos, incluso si tienen autorización para sacar material fuera de la biblioteca.',
      )
      cerrarFormulario()
      return
    }

    if (
      prestamoActual.estado !== 'Prestado' &&
      prestamoActual.estado !== 'Vencido'
    ) {
      mostrarNotificacion(
        'error',
        'No se pudo renovar el préstamo',
        'El préstamo ya no está pendiente de devolución.',
      )
      cerrarFormulario()
      return
    }

    if (datos.nuevaFechaDevolucion <= hoy) {
      mostrarNotificacion(
        'error',
        'Fecha de renovación inválida',
        'La nueva fecha de devolución debe ser posterior al día de hoy.',
      )
      return
    }

    if (
      prestamoActual.fechaDevolucionEsperada >= hoy &&
      datos.nuevaFechaDevolucion <=
        prestamoActual.fechaDevolucionEsperada
    ) {
      mostrarNotificacion(
        'error',
        'Fecha de renovación inválida',
        'La nueva fecha debe ser posterior a la fecha de devolución que tenía el préstamo.',
      )
      return
    }

    const fechaAnterior = prestamoActual.fechaDevolucionEsperada
    const numeroRenovacion =
      (prestamoActual.contadorRenovaciones ?? 0) + 1
    const fechaRenovacion = obtenerFechaLocal()

    const prestamoActualizado: Prestamo = {
      ...prestamoActual,
      estado: 'Prestado',
      fechaDevolucionEsperada: datos.nuevaFechaDevolucion,
      contadorRenovaciones: numeroRenovacion,
      fechaUltimaRenovacion: fechaRenovacion,
    }

    setPrestamos((actuales) =>
      actuales.map((prestamo) =>
        prestamo.id === prestamoActual.id
          ? prestamoActualizado
          : prestamo,
      ),
    )

    const nuevaRenovacion: Renovacion = {
      id:
        renovaciones.length > 0
          ? Math.max(...renovaciones.map((item) => item.id)) + 1
          : 1,
      idPrestamo: prestamoActual.id,
      nombreUsuario: prestamoActual.usuario.nombreCompleto,
      matricula: prestamoActual.usuario.matricula,
      tituloMaterial: prestamoActual.tituloMaterial,
      responsable: datos.responsable,
      fechaRenovacion,
      fechaAnteriorDevolucion: fechaAnterior,
      nuevaFechaDevolucion: datos.nuevaFechaDevolucion,
      numeroRenovacion,
      observaciones: datos.observaciones,
    }

    setRenovaciones((actuales) => [...actuales, nuevaRenovacion])

    cerrarFormulario()
    setBusqueda('')

    mostrarNotificacion(
      'success',
      'Renovación registrada',
      'La renovación se registró correctamente. El préstamo vuelve a estar activo con su nueva fecha de devolución.',
    )
  }

  function renderizarPrestamos(
    lista: Prestamo[],
    tipo: 'devolucion' | 'renovacion',
  ) {
    if (lista.length === 0) {
      return (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-lg font-semibold text-gray-700">
            No hay préstamos para mostrar.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Cuando existan préstamos en esta categoría, aparecerán aquí.
          </p>
        </div>
      )
    }

    return (
      <div className="space-y-3">
        {lista.map((prestamo) => {
          const etiqueta = obtenerEtiqueta(prestamo, hoy)

          return (
            <article
              key={prestamo.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-gray-800">
                      {prestamo.usuario.nombreCompleto}
                    </h3>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                      {prestamo.usuario.matricula}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${etiqueta.color}`}
                    >
                      {etiqueta.texto}
                    </span>
                  </div>

                  <p className="text-base text-gray-700">
                    <span className="font-semibold">Material:</span>{' '}
                    {prestamo.tituloMaterial}
                  </p>

                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
                    <span>
                      <strong>Préstamo:</strong> #{prestamo.id}
                    </span>

                    <span>
                      <strong>Fecha límite:</strong>{' '}
                      <span className="font-semibold text-gray-800">
                        {formatearFecha(
                          prestamo.fechaDevolucionEsperada,
                        )}
                      </span>
                    </span>

                    {tipo === 'renovacion' && (
                      <span>
                        <strong>Renovaciones:</strong>{' '}
                        {prestamo.contadorRenovaciones ?? 0}
                      </span>
                    )}
                  </div>

                  {tipo === 'renovacion' &&
                    etiqueta.texto === 'Vencido' && (
                      <p className="text-sm font-medium text-red-700">
                        Este préstamo está vencido. La renovación
                        regularizará su fecha de devolución.
                      </p>
                    )}
                </div>

                {puedeRegistrar && (
                  <div className="flex flex-col gap-2 sm:flex-row lg:min-w-[230px] lg:flex-col">
                    <button
                      type="button"
                      onClick={() =>
                        seleccionarPrestamo(
                          prestamo,
                          tipo === 'devolucion'
                            ? 'devolver'
                            : 'renovar',
                        )
                      }
                      className="min-h-12 rounded-lg bg-[#315F86] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#274D6D]"
                    >
                      {tipo === 'devolucion'
                        ? 'Registrar devolución'
                        : 'Renovar préstamo'}
                    </button>
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>
    )
  }

  if (!puedeVisualizar) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-bold text-red-700">
          Acceso no autorizado
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          No tienes permiso para consultar el módulo de devoluciones.
          Solicita autorización al administrador.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {alerta && (
        <AlertMessage
          type={alerta.tipo}
          title={alerta.titulo}
          message={alerta.mensaje}
          onClose={cerrarAlerta}
        />
      )}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          aria-pressed={vista === 'devoluciones' && filtroFecha === 'vencidos'}
          onClick={() => filtrarPorFecha('vencidos')}
          className={`rounded-xl border-2 p-4 text-left transition hover:bg-red-50 ${
            vista === 'devoluciones' && filtroFecha === 'vencidos'
              ? 'border-red-500 bg-red-50 shadow-sm'
              : 'border-red-200 bg-white hover:border-red-400'
          }`}
        >
          <p className="text-sm font-semibold text-red-700">
            Préstamos vencidos
          </p>
          <p className="mt-1 text-3xl font-bold text-red-700">
            {prestamosVencidos.length}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Requieren atención inmediata
          </p>
        </button>

        <button
          type="button"
          aria-pressed={vista === 'devoluciones' && filtroFecha === 'hoy'}
          onClick={() => filtrarPorFecha('hoy')}
          className={`rounded-xl border-2 p-4 text-left transition hover:bg-amber-50 ${
            vista === 'devoluciones' && filtroFecha === 'hoy'
              ? 'border-amber-500 bg-amber-50 shadow-sm'
              : 'border-amber-200 bg-white hover:border-amber-400'
          }`}
        >
          <p className="text-sm font-semibold text-amber-800">
            Vencen hoy
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-700">
            {prestamosDeHoy.length}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Deben devolverse hoy
          </p>
        </button>

        <button
          type="button"
          aria-pressed={vista === 'devoluciones' && filtroFecha === 'proximos'}
          onClick={() => filtrarPorFecha('proximos')}
          className={`rounded-xl border-2 p-4 text-left transition hover:bg-blue-50 ${
            vista === 'devoluciones' && filtroFecha === 'proximos'
              ? 'border-blue-500 bg-blue-50 shadow-sm'
              : 'border-blue-200 bg-white hover:border-blue-400'
          }`}
        >
          <p className="text-sm font-semibold text-blue-700">
            Próximos 7 días
          </p>
          <p className="mt-1 text-3xl font-bold text-blue-700">
            {prestamosProximos.length}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Próximas fechas límite
          </p>
        </button>

        <button
          type="button"
          aria-pressed={vista === 'renovaciones'}
          onClick={() => cambiarVista('renovaciones')}
          className={`rounded-xl border-2 p-4 text-left transition hover:bg-green-50 ${
            vista === 'renovaciones'
              ? 'border-green-500 bg-green-50 shadow-sm'
              : 'border-green-200 bg-white hover:border-green-400'
          }`}
        >
          <p className="text-sm font-semibold text-green-700">
            Disponibles para renovar
          </p>
          <p className="mt-1 text-3xl font-bold text-green-700">
            {prestamosParaRenovar.length}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Activos y vencidos, excepto visitantes
          </p>
        </button>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => cambiarVista('devoluciones')}
          className={`flex min-h-16 items-center justify-center rounded-xl border-2 px-4 py-4 text-lg font-bold transition-colors ${
            vista === 'devoluciones'
              ? 'border-[#315F86] bg-[#315F86] text-white hover:bg-[#274D6D]'
              : 'border-gray-200 bg-white text-gray-700 hover:border-[#315F86] hover:bg-gray-50'
          }`}
        >
          Devoluciones
        </button>

        <button
          type="button"
          onClick={() => cambiarVista('renovaciones')}
          className={`flex min-h-16 items-center justify-center rounded-xl border-2 px-4 py-4 text-lg font-bold transition-colors ${
            vista === 'renovaciones'
              ? 'border-[#315F86] bg-[#315F86] text-white hover:bg-[#274D6D]'
              : 'border-gray-200 bg-white text-gray-700 hover:border-[#315F86] hover:bg-gray-50'
          }`}
        >
          Renovaciones
        </button>

        <button
          type="button"
          onClick={() => cambiarVista('historial')}
          className={`flex min-h-16 items-center justify-center rounded-xl border-2 px-4 py-4 text-lg font-bold transition-colors ${
            vista === 'historial'
              ? 'border-[#315F86] bg-[#315F86] text-white hover:bg-[#274D6D]'
              : 'border-gray-200 bg-white text-gray-700 hover:border-[#315F86] hover:bg-gray-50'
          }`}
        >
          Historial
        </button>
      </section>

      {modo === 'devolver' && prestamoSeleccionado && puedeRegistrar && (
        <DevolucionForm
          prestamo={prestamoSeleccionado}
          onGuardar={registrarDevolucion}
          onCancelar={cerrarFormulario}
          onError={(mensaje) =>
            mostrarNotificacion(
              'error',
              'No se pudo registrar la devolución',
              mensaje,
            )
          }
        />
      )}

      {modo === 'renovar' && prestamoSeleccionado && puedeRegistrar && (
        <RenovacionForm
          prestamo={prestamoSeleccionado}
          onGuardar={registrarRenovacion}
          onCancelar={cerrarFormulario}
          onError={(mensaje) =>
            mostrarNotificacion(
              'error',
              'No se pudo renovar el préstamo',
              mensaje,
            )
          }
        />
      )}

      {vista === 'devoluciones' && !modo && (
        <section className="space-y-4">
          <div>
            <label
              htmlFor="buscarDevolucion"
              className="mb-2 block text-base font-semibold text-gray-700"
            >
              Buscar préstamo
            </label>
            <input
              id="buscarDevolucion"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Escribe nombre, matrícula o material..."
              className="min-h-12 w-full rounded-lg border border-gray-300 px-4 py-3 text-base outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
            />
          </div>

          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">
              Préstamos encontrados
            </h3>
            <span className="text-sm font-semibold text-gray-600">
              {prestamosVisibles.length} resultados
            </span>
          </div>

          {renderizarPrestamos(prestamosVisibles, 'devolucion')}

          <section className="space-y-3 pt-4">
            <h2 className="text-xl font-bold text-gray-800">
              Devoluciones registradas
            </h2>
            <DevolucionesTable devoluciones={devoluciones} />
          </section>
        </section>
      )}

      {vista === 'renovaciones' && !modo && (
        <section className="space-y-4">
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <h2 className="text-xl font-bold text-green-900">
              Gestión de renovaciones
            </h2>
            <p className="mt-2 text-base text-green-800">
              Aquí aparecen los préstamos activos y vencidos de alumnos,
              docentes y administrativos. Los préstamos vencidos pueden
              renovarse con autorización de la encargada, registrando una
              nueva fecha posterior al día de hoy. Los visitantes no pueden
              renovar, incluso si tienen autorización de salida externa.
            </p>
          </div>

          <div>
            <label
              htmlFor="buscarRenovacion"
              className="mb-2 block text-base font-semibold text-gray-700"
            >
              Buscar préstamo para renovar
            </label>
            <input
              id="buscarRenovacion"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Nombre, matrícula o título del material..."
              className="min-h-12 w-full rounded-lg border border-gray-300 px-4 py-3 text-base outline-none focus:border-[#315F86] focus:ring-2 focus:ring-[#315F86]/20"
            />
          </div>

          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">
              Préstamos disponibles para renovar
            </h3>
            <span className="text-sm font-semibold text-gray-600">
              {renovacionesVisibles.length} resultados
            </span>
          </div>

          {renderizarPrestamos(renovacionesVisibles, 'renovacion')}
        </section>
      )}

      {vista === 'historial' && !modo && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-800">
            Historial de movimientos
          </h2>
          <HistorialDevoluciones
            devoluciones={devoluciones}
            renovaciones={renovaciones}
          />
        </section>
      )}
    </div>
  )
}
