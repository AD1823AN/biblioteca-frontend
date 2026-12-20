
import { useEffect, useMemo, useState } from 'react'

import type { Libro } from '../../types/libros.types'
import type {
  InventarioMaterial,
  MovimientoInventario,
  ModalidadInventario,
  ExistenciasPorEstado,
} from '../../types/inventario.types'

import {
  obtenerInventarioCompleto,
  obtenerMovimientosInventario,
  obtenerResumenInventario,
  guardarConfiguracionInventario,
} from '../../services/inventario.service'

import InventarioResumen, {
  type FiltroRapidoInventario,
} from './components/InventarioResumen'

import InventarioTable from './components/InventarioTable'
import InventarioDetalle from './components/InventarioDetalle'
import InventarioForm from './components/InventarioForm'
import MovimientosTable from './components/MovimientosTable'

import AlertMessage from '../../components/common/AlertMessage'
import type { AlertType } from '../../components/common/AlertMessage'

import { useNotificaciones } from '../../context/NotificacionesContext'
import { useAuth } from '../../context/AuthContext'

const STORAGE_LIBROS = 'biblioteca_libros'

interface Alerta {
  type: AlertType
  title: string
  message: string
}

type FiltroFechaInventario =
  | 'hoy'
  | 'semana'
  | 'mes'
  | 'todo'
  | 'personalizado'

function obtenerFechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function convertirFecha(fecha?: string): string {
  if (!fecha) return ''

  const fechaConvertida = new Date(fecha)

  if (Number.isNaN(fechaConvertida.getTime())) return ''

  return obtenerFechaLocal(fechaConvertida)
}

function coincideFiltroFecha(
  fecha: string | undefined,
  filtro: FiltroFechaInventario,
  fechaInicio: string,
  fechaFin: string,
): boolean {
  if (filtro === 'todo') return true

  const fechaRegistro = convertirFecha(fecha)

  if (!fechaRegistro) return false

  const hoy = obtenerFechaLocal(new Date())

  if (filtro === 'hoy') {
    return fechaRegistro === hoy
  }

  if (filtro === 'semana') {
    const inicioSemana = new Date()
    const diaSemana = inicioSemana.getDay()

    inicioSemana.setDate(
      inicioSemana.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1),
    )

    const inicio = obtenerFechaLocal(inicioSemana)

    return fechaRegistro >= inicio && fechaRegistro <= hoy
  }

  if (filtro === 'mes') {
    const fechaActual = new Date()

    const inicioMes = `${fechaActual.getFullYear()}-${String(
      fechaActual.getMonth() + 1,
    ).padStart(2, '0')}-01`

    return fechaRegistro >= inicioMes && fechaRegistro <= hoy
  }

  if (filtro === 'personalizado') {
    if (fechaInicio && fechaRegistro < fechaInicio) return false
    if (fechaFin && fechaRegistro > fechaFin) return false

    return Boolean(fechaInicio || fechaFin)
  }

  return true
}

function leerLibros(): Libro[] {
  try {
    const contenido = localStorage.getItem(STORAGE_LIBROS)

    if (!contenido) {
      return []
    }

    const libros = JSON.parse(contenido) as Libro[]

    return libros.map((libro) => ({
      ...libro,
      ejemplares: libro.ejemplares ?? [],
      historialPrestamos: libro.historialPrestamos ?? [],
    }))
  } catch (error) {
    console.error('Error al leer los materiales:', error)
    return []
  }
}

export default function InventarioPage() {
  const { esAdmin, tienePermiso } = useAuth()

  const puedeVisualizar =
    esAdmin || tienePermiso('inventario', 'visualizar')

  const puedeRegistrar =
    esAdmin || tienePermiso('inventario', 'registrar')

  const puedeEditar =
    esAdmin || tienePermiso('inventario', 'editar')

  const {
    mostrarNotificacion: registrarNotificacion,
  } = useNotificaciones()

  const [libros, setLibros] = useState<Libro[]>(leerLibros)

  const [inventario, setInventario] = useState<InventarioMaterial[]>([])
  const [movimientos, setMovimientos] = useState<MovimientoInventario[]>([])

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [filtroTipo, setFiltroTipo] = useState('Todos')

  const [filtroRapido, setFiltroRapido] =
    useState<FiltroRapidoInventario>('Todos')

  // FILTROS DE FECHA DE EXISTENCIAS
  const [filtroFechaExistencias, setFiltroFechaExistencias] =
    useState<FiltroFechaInventario>('todo')

  const [fechaInicioExistencias, setFechaInicioExistencias] =
    useState('')

  const [fechaFinExistencias, setFechaFinExistencias] =
    useState('')

  // FILTROS DE FECHA DE MOVIMIENTOS
  const [filtroFechaMovimientos, setFiltroFechaMovimientos] =
    useState<FiltroFechaInventario>('todo')

  const [fechaInicioMovimientos, setFechaInicioMovimientos] =
    useState('')

  const [fechaFinMovimientos, setFechaFinMovimientos] =
    useState('')

  const [materialSeleccionado, setMaterialSeleccionado] =
    useState<Libro | null>(null)

  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  const [alerta, setAlerta] = useState<Alerta | null>(null)

  // MOSTRAR ALERTA Y REGISTRARLA EN LA CAMPANITA
  function mostrarAlerta(
    type: AlertType,
    title: string,
    message: string,
  ) {
    setAlerta({
      type,
      title,
      message,
    })

    registrarNotificacion(
      {
        tipo: type,
        titulo: title,
        mensaje: message,
      },
      {
        mostrarAviso: false,
      },
    )
  }

  // CERRAR EL FORMULARIO SI SE RETIRA EL PERMISO DE REGISTRO.
  useEffect(() => {
    if (mostrarFormulario && !puedeRegistrar) {
      setMostrarFormulario(false)
    }
  }, [mostrarFormulario, puedeRegistrar])

  // ACTUALIZAR INFORMACIÓN DEL INVENTARIO
  function actualizarInventario() {
    const librosActuales = leerLibros()

    setLibros(librosActuales)
    setInventario(obtenerInventarioCompleto(librosActuales))
    setMovimientos(obtenerMovimientosInventario())
  }

  useEffect(() => {
    actualizarInventario()
  }, [])

  useEffect(() => {
    const actualizarDesdeStorage = () => {
      actualizarInventario()
    }

    window.addEventListener('storage', actualizarDesdeStorage)

    return () => {
      window.removeEventListener('storage', actualizarDesdeStorage)
    }
  }, [])

  const resumen = useMemo(
    () => obtenerResumenInventario(libros),
    [libros],
  )

  // APLICAR FILTROS RÁPIDOS
  function aplicarFiltroRapido(filtro: FiltroRapidoInventario) {
    setFiltroRapido(filtro)
    setFiltroEstado('Todos')
  }

  // FILTRAR INVENTARIO
  const inventarioFiltrado = useMemo(() => {
    return inventario.filter((item) => {
      const texto = busqueda.toLowerCase().trim()

      const titulo = (item.titulo ?? '').toLowerCase()
      const clave = (item.claveInterna ?? '').toLowerCase()
      const tipo = (item.tipoMaterial ?? '').toLowerCase()
      const editorial = (item.editorial ?? '').toLowerCase()

      const coincideBusqueda =
        titulo.includes(texto) ||
        clave.includes(texto) ||
        tipo.includes(texto) ||
        editorial.includes(texto)

      const coincideEstado =
        filtroEstado === 'Todos' ||
        item.estadoMaterial === filtroEstado

      const coincideTipo =
        filtroTipo === 'Todos' ||
        item.tipoMaterial === filtroTipo

      let coincideFiltroRapido = true

      switch (filtroRapido) {
        case 'Disponibles':
          coincideFiltroRapido = item.disponibles > 0
          break

        case 'Prestados':
          coincideFiltroRapido = item.prestados > 0
          break

        case 'En reparación':
          coincideFiltroRapido = item.enReparacion > 0
          break

        case 'Dados de baja':
          coincideFiltroRapido = item.dadosDeBaja > 0
          break

        case 'Extraviados':
          coincideFiltroRapido = item.extraviados > 0
          break

        case 'Activo':
          coincideFiltroRapido = item.estadoMaterial === 'Activo'
          break

        case 'Inactivo':
          coincideFiltroRapido = item.estadoMaterial === 'Inactivo'
          break

        case 'Con existencias':
          coincideFiltroRapido = item.totalExistencias > 0
          break

        default:
          coincideFiltroRapido = true
      }

      return (
        coincideBusqueda &&
        coincideEstado &&
        coincideTipo &&
        coincideFiltroRapido
      )
    })
  }, [
    inventario,
    busqueda,
    filtroEstado,
    filtroTipo,
    filtroRapido,
  ])

  // FILTRAR EXISTENCIAS POR FECHA DE REGISTRO
  const existenciasFiltradas = useMemo(() => {
    return inventarioFiltrado.filter((item) => {
      if (filtroFechaExistencias === 'todo') return true

      const libroRelacionado = libros.find(
        (libro) => libro.id === item.idMaterial,
      )

      return coincideFiltroFecha(
        libroRelacionado?.fechaRegistro,
        filtroFechaExistencias,
        fechaInicioExistencias,
        fechaFinExistencias,
      )
    })
  }, [
    inventarioFiltrado,
    libros,
    filtroFechaExistencias,
    fechaInicioExistencias,
    fechaFinExistencias,
  ])

  // FILTRAR MOVIMIENTOS POR FECHA
  const movimientosFiltrados = useMemo(() => {
    return movimientos.filter((movimiento) =>
      coincideFiltroFecha(
        movimiento.fecha,
        filtroFechaMovimientos,
        fechaInicioMovimientos,
        fechaFinMovimientos,
      ),
    )
  }, [
    movimientos,
    filtroFechaMovimientos,
    fechaInicioMovimientos,
    fechaFinMovimientos,
  ])

  // CAMBIAR FILTRO DE FECHA DE EXISTENCIAS
  function cambiarFiltroExistencias(filtro: FiltroFechaInventario) {
    setFiltroFechaExistencias(filtro)
    setFechaInicioExistencias('')
    setFechaFinExistencias('')
  }

  // CAMBIAR FILTRO DE FECHA DE MOVIMIENTOS
  function cambiarFiltroMovimientos(filtro: FiltroFechaInventario) {
    setFiltroFechaMovimientos(filtro)
    setFechaInicioMovimientos('')
    setFechaFinMovimientos('')
  }

  // ABRIR DETALLE DEL MATERIAL
  function abrirDetalle(item: InventarioMaterial) {
    const libro = libros.find(
      (material) => material.id === item.idMaterial,
    )

    if (libro) {
      setMaterialSeleccionado(libro)
    }
  }

  function cerrarDetalle() {
    setMaterialSeleccionado(null)
  }

  // GUARDAR CAMBIOS DEL INVENTARIO
  function guardarEdicionInventario(
    libroActualizado: Libro,
    modalidad: ModalidadInventario,
    existencias: ExistenciasPorEstado,
  ) {
    // VALIDAR PERMISO ANTES DE MODIFICAR LOCALSTORAGE.
    if (!puedeEditar) {
      mostrarAlerta(
        'warning',
        'Permiso denegado',
        'No tienes autorización para editar las existencias del inventario.',
      )
      return
    }

    try {
      const librosActuales = leerLibros()

      const libroExiste = librosActuales.some(
        (libro) => libro.id === libroActualizado.id,
      )

      if (!libroExiste) {
        mostrarAlerta(
          'error',
          'Material no encontrado',
          'No se encontró el material que intentas actualizar. Actualiza el inventario e inténtalo nuevamente.',
        )
        return
      }

      const fechaActual = new Date().toISOString()

      const librosActualizados = librosActuales.map((libro) =>
        libro.id === libroActualizado.id
          ? {
              ...libro,
              ...libroActualizado,
              fechaActualizacion: fechaActual,
            }
          : libro,
      )

      // GUARDAR MATERIALES Y EJEMPLARES
      localStorage.setItem(
        STORAGE_LIBROS,
        JSON.stringify(librosActualizados),
      )

      // GUARDAR MODALIDAD Y EXISTENCIAS
      guardarConfiguracionInventario({
        idMaterial: libroActualizado.id,
        modalidad,
        existencias,
        fechaActualizacion: fechaActual,
      })

      // ACTUALIZAR INFORMACIÓN
      setLibros(librosActualizados)
      setInventario(obtenerInventarioCompleto(librosActualizados))
      setMovimientos(obtenerMovimientosInventario())

      const libroGuardado = librosActualizados.find(
        (libro) => libro.id === libroActualizado.id,
      )

      if (libroGuardado) {
        setMaterialSeleccionado(libroGuardado)
      }

      mostrarAlerta(
        'success',
        'Inventario actualizado',
        `Las existencias de "${libroActualizado.titulo}" se actualizaron correctamente.`,
      )
    } catch (error) {
      console.error('Error al guardar el inventario:', error)

      mostrarAlerta(
        'error',
        'Error al actualizar',
        'Ocurrió un problema al guardar los cambios del inventario. Inténtalo nuevamente.',
      )
    }
  }

  // ABRIR FORMULARIO DE MOVIMIENTOS
  function abrirFormularioMovimiento() {
    if (!puedeRegistrar) {
      mostrarAlerta(
        'warning',
        'Permiso denegado',
        'No tienes autorización para registrar movimientos de inventario.',
      )
      return
    }

    setMostrarFormulario(true)
  }

  // FINALIZAR REGISTRO DE MOVIMIENTO
  function finalizarMovimiento() {
    // VALIDAR PERMISO ANTES DE CONFIRMAR LA OPERACIÓN.
    if (!puedeRegistrar) {
      mostrarAlerta(
        'warning',
        'Permiso denegado',
        'No tienes autorización para registrar movimientos de inventario.',
      )
      setMostrarFormulario(false)
      return
    }

    actualizarInventario()
    setMostrarFormulario(false)
    setMaterialSeleccionado(null)

    mostrarAlerta(
      'success',
      'Movimiento registrado',
      'El movimiento de inventario se registró correctamente.',
    )
  }

  // LIMPIAR FILTROS GENERALES
  function limpiarFiltros() {
    setBusqueda('')
    setFiltroEstado('Todos')
    setFiltroTipo('Todos')
    setFiltroRapido('Todos')
  }

  // PROTECCIÓN DE VISUALIZACIÓN
  if (!puedeVisualizar) {
    return (
      <div className="p-6">
        <AlertMessage
          type="warning"
          title="Acceso restringido"
          message="No tienes autorización para visualizar el módulo de inventario. Solicita acceso al administrador." onClose={function (): void {
            throw new Error('Function not implemented.')
          } }        />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* ENCABEZADO */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {puedeRegistrar && (
          <button
            type="button"
            onClick={abrirFormularioMovimiento}
            className="rounded-lg bg-[#315F86] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#274D6D]"
          >
            + Registrar movimiento
          </button>
        )}
      </header>

      {/* RESUMEN */}
      <InventarioResumen
        resumen={resumen}
        filtroActivo={filtroRapido}
        onFiltrar={aplicarFiltroRapido}
      />

      {/* FILTROS GENERALES */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            Consultar inventario
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Busca materiales y combina los filtros disponibles.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            type="text"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por título, clave o editorial..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />

          <select
            value={filtroTipo}
            onChange={(event) => setFiltroTipo(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          >
            <option value="Todos">Todos los tipos de material</option>
            <option value="Libro">Libro</option>
            <option value="Revista">Revista</option>
            <option value="CD">CD</option>
            <option value="Enciclopedia">Enciclopedia</option>
            <option value="Tesis">Tesis</option>
            <option value="Informe de residencias">
              Informe de residencias
            </option>
            <option value="Manual">Manual</option>
            <option value="Otro">Otro</option>
          </select>

          <select
            value={filtroEstado}
            onChange={(event) => {
              setFiltroEstado(event.target.value)
              setFiltroRapido('Todos')
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
          <p className="text-sm text-gray-500">
            Resultados encontrados:{' '}
            <strong className="text-gray-800">
              {inventarioFiltrado.length}
            </strong>
          </p>

          {(busqueda ||
            filtroEstado !== 'Todos' ||
            filtroTipo !== 'Todos' ||
            filtroRapido !== 'Todos') && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* EXISTENCIAS REGISTRADAS */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-gray-800">
            Existencias registradas
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Consulta los materiales según su fecha de registro.
          </p>
        </div>

        {/* FILTROS DE FECHA */}
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {([
              ['hoy', 'Hoy'],
              ['semana', 'Esta semana'],
              ['mes', 'Este mes'],
              ['todo', 'Todas las fechas'],
            ] as const).map(([valor, etiqueta]) => (
              <button
                key={valor}
                type="button"
                onClick={() => cambiarFiltroExistencias(valor)}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  filtroFechaExistencias === valor
                    ? 'border-[#315F86] bg-[#315F86] text-white'
                    : 'border-gray-300 bg-white text-gray-600 hover:border-[#315F86] hover:bg-blue-50'
                }`}
              >
                {etiqueta}
              </button>
            ))}

            <button
              type="button"
              onClick={() => cambiarFiltroExistencias('personalizado')}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                filtroFechaExistencias === 'personalizado'
                  ? 'border-[#315F86] bg-[#315F86] text-white'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-[#315F86] hover:bg-blue-50'
              }`}
            >
              Personalizado
            </button>
          </div>

          {filtroFechaExistencias === 'personalizado' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-gray-700">
                Fecha inicial

                <input
                  type="date"
                  value={fechaInicioExistencias}
                  max={fechaFinExistencias || undefined}
                  onChange={(event) =>
                    setFechaInicioExistencias(event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#315F86] focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <label className="text-sm font-medium text-gray-700">
                Fecha final

                <input
                  type="date"
                  value={fechaFinExistencias}
                  min={fechaInicioExistencias || undefined}
                  onChange={(event) =>
                    setFechaFinExistencias(event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#315F86] focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
            <p className="text-sm text-gray-600">
              Existencias encontradas:{' '}
              <strong className="text-gray-900">
                {existenciasFiltradas.length}
              </strong>
            </p>

            {(filtroFechaExistencias !== 'todo' ||
              fechaInicioExistencias ||
              fechaFinExistencias) && (
              <button
                type="button"
                onClick={() => cambiarFiltroExistencias('todo')}
                className="text-sm font-semibold text-[#315F86] hover:underline"
              >
                Limpiar fechas
              </button>
            )}
          </div>
        </div>

        {/* TABLA DE EXISTENCIAS */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <InventarioTable
            inventario={existenciasFiltradas}
            onConsultar={abrirDetalle}
          />
        </div>
      </section>

      {/* HISTORIAL DE MOVIMIENTOS */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-gray-800">
            Historial de movimientos
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Consulta las entradas, salidas y modificaciones del inventario por fecha.
          </p>
        </div>

        {/* FILTROS DE FECHA */}
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {([
              ['hoy', 'Hoy'],
              ['semana', 'Esta semana'],
              ['mes', 'Este mes'],
              ['todo', 'Todo el historial'],
            ] as const).map(([valor, etiqueta]) => (
              <button
                key={valor}
                type="button"
                onClick={() => cambiarFiltroMovimientos(valor)}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  filtroFechaMovimientos === valor
                    ? 'border-[#315F86] bg-[#315F86] text-white'
                    : 'border-gray-300 bg-white text-gray-600 hover:border-[#315F86] hover:bg-blue-50'
                }`}
              >
                {etiqueta}
              </button>
            ))}

            <button
              type="button"
              onClick={() => cambiarFiltroMovimientos('personalizado')}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                filtroFechaMovimientos === 'personalizado'
                  ? 'border-[#315F86] bg-[#315F86] text-white'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-[#315F86] hover:bg-blue-50'
              }`}
            >
              Personalizado
            </button>
          </div>

          {filtroFechaMovimientos === 'personalizado' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-gray-700">
                Fecha inicial

                <input
                  type="date"
                  value={fechaInicioMovimientos}
                  max={fechaFinMovimientos || undefined}
                  onChange={(event) =>
                    setFechaInicioMovimientos(event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#315F86] focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <label className="text-sm font-medium text-gray-700">
                Fecha final

                <input
                  type="date"
                  value={fechaFinMovimientos}
                  min={fechaInicioMovimientos || undefined}
                  onChange={(event) =>
                    setFechaFinMovimientos(event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#315F86] focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
            <p className="text-sm text-gray-600">
              Movimientos encontrados:{' '}
              <strong className="text-gray-900">
                {movimientosFiltrados.length}
              </strong>
            </p>

            {(filtroFechaMovimientos !== 'todo' ||
              fechaInicioMovimientos ||
              fechaFinMovimientos) && (
              <button
                type="button"
                onClick={() => cambiarFiltroMovimientos('todo')}
                className="text-sm font-semibold text-[#315F86] hover:underline"
              >
                Limpiar fechas
              </button>
            )}
          </div>
        </div>

        {/* TABLA DE MOVIMIENTOS */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <MovimientosTable movimientos={movimientosFiltrados} />
        </div>
      </section>

      {/* FORMULARIO DE MOVIMIENTOS */}
      {mostrarFormulario && puedeRegistrar && (
        <InventarioForm
          libros={libros}
          onGuardar={finalizarMovimiento}
          onCancelar={() => setMostrarFormulario(false)}
        />
      )}

      {/* DETALLE DEL INVENTARIO */}
      {materialSeleccionado && (
        <InventarioDetalle
          libro={materialSeleccionado}
          onCerrar={cerrarDetalle}
          onGuardar={guardarEdicionInventario}
        />
      )}

      {/* NOTIFICACIÓN GENERAL */}
      {alerta && (
        <AlertMessage
          type={alerta.type}
          title={alerta.title}
          message={alerta.message}
          onClose={() => setAlerta(null)}
        />
      )}
    </div>
  )
}
