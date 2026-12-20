
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'

import type { Usuario } from '../../../types/usuarios.types'
import type {
  Libro,
  Ejemplar,
  UbicacionMaterial,
} from '../../../types/libros.types'
import type {
  EstadoFisicoPrestamo,
  Prestamo,
} from '../../../types/prestamos.types'

import { useAuth } from '../../../context/AuthContext'

interface PrestamoFormProps {
  usuarios: Usuario[]
  libros: Libro[]
  onSubmit: (
    prestamo: Omit<Prestamo, 'id' | 'estado'>,
  ) => boolean
  prestamoInicial?: Prestamo | null
  onCancelarEdicion?: () => void
  onError: (mensaje: string) => void
}

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function formatearUbicacion(
  ubicacion?: UbicacionMaterial,
): string {
  if (!ubicacion) return 'Ubicación no registrada'

  const { pasillo, estante, nivel } = ubicacion

  if (!pasillo && !estante && !nivel) {
    return 'Ubicación no registrada'
  }

  return [
    pasillo ? `Pasillo ${pasillo}` : '',
    estante ? `Estante ${estante}` : '',
    nivel ? `Nivel ${nivel}` : '',
  ]
    .filter(Boolean)
    .join(' · ')
}

export default function PrestamoForm({
  usuarios,
  libros,
  onSubmit,
  prestamoInicial,
  onCancelarEdicion,
  onError,
}: PrestamoFormProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const esEdicion = Boolean(prestamoInicial)

  const puedeRegistrar =
    esAdmin || tienePermiso('prestamos', 'registrar')

  const puedeEditar =
    esAdmin || tienePermiso('prestamos', 'editar')

  const puedeGuardar = esEdicion
    ? puedeEditar
    : puedeRegistrar

  const [busquedaUsuario, setBusquedaUsuario] = useState('')
  const [usuarioSeleccionado, setUsuarioSeleccionado] =
    useState<Usuario | null>(null)

  const [busquedaMaterial, setBusquedaMaterial] = useState('')
  const [materialSeleccionado, setMaterialSeleccionado] =
    useState<number | null>(null)

  const [ejemplarSeleccionado, setEjemplarSeleccionado] = useState('')

  const [responsable, setResponsable] = useState('')
  const [fechaPrestamo, setFechaPrestamo] = useState(obtenerFechaLocal())
  const [fechaDevolucion, setFechaDevolucion] = useState('')

  const [tipoPrestamo, setTipoPrestamo] =
    useState('Préstamo en sala')

  const [autorizarSalida, setAutorizarSalida] = useState(false)
  const [responsableAutorizacion, setResponsableAutorizacion] =
    useState('')

  const [estadoFisico, setEstadoFisico] =
    useState<EstadoFisicoPrestamo>('Bueno')

  const [observaciones, setObservaciones] = useState('')

  useEffect(() => {
    if (!prestamoInicial) {
      setUsuarioSeleccionado(null)
      setBusquedaUsuario('')
      setMaterialSeleccionado(null)
      setBusquedaMaterial('')
      setEjemplarSeleccionado('')
      setResponsable('')
      setFechaPrestamo(obtenerFechaLocal())
      setFechaDevolucion('')
      setTipoPrestamo('Préstamo en sala')
      setAutorizarSalida(false)
      setResponsableAutorizacion('')
      setEstadoFisico('Bueno')
      setObservaciones('')
      return
    }

    const usuario = usuarios.find(
      (item) => item.id === prestamoInicial.usuario.id,
    )

    const esVisitante =
      prestamoInicial.usuario.tipoUsuario === 'Visitante'

    const salidaAutorizada =
      prestamoInicial.salidaVisitanteAutorizada ?? false

    setUsuarioSeleccionado(usuario ?? null)
    setBusquedaUsuario('')
    setMaterialSeleccionado(prestamoInicial.idMaterial ?? null)
    setBusquedaMaterial('')

    setEjemplarSeleccionado(
      prestamoInicial.idEjemplar !== undefined
        ? String(prestamoInicial.idEjemplar)
        : '',
    )

    setResponsable(
      prestamoInicial.responsable.nombreCompleto,
    )

    setFechaPrestamo(prestamoInicial.fechaPrestamo)
    setFechaDevolucion(prestamoInicial.fechaDevolucionEsperada)

    setTipoPrestamo(
      esVisitante
        ? salidaAutorizada
          ? 'Préstamo externo'
          : 'Préstamo en sala'
        : prestamoInicial.tipoPrestamo,
    )

    setAutorizarSalida(esVisitante && salidaAutorizada)

    setResponsableAutorizacion(
      prestamoInicial.responsableAutorizacionSalida ?? '',
    )

    setEstadoFisico(prestamoInicial.estadoFisicoMaterial)
    setObservaciones(prestamoInicial.observaciones ?? '')
  }, [prestamoInicial, usuarios])

  const mostrarError = (mensaje: string) => {
    onError(mensaje)
  }

  const usuariosEncontrados = useMemo(() => {
    const busqueda = normalizarTexto(busquedaUsuario)

    if (!busqueda) return []

    return usuarios
      .filter((usuario) => {
        const nombreCompleto = [
          usuario.nombre,
          usuario.apellido1,
          usuario.apellido2,
        ].join(' ')

        const usuarioActivo =
          usuario.estado === 'Activo' ||
          usuario.id === prestamoInicial?.usuario.id

        return (
          usuarioActivo &&
          (
            normalizarTexto(usuario.matricula).includes(busqueda) ||
            normalizarTexto(nombreCompleto).includes(busqueda)
          )
        )
      })
      .slice(0, 10)
  }, [busquedaUsuario, usuarios, prestamoInicial])

  const materialesPrestables = useMemo(
    () =>
      libros.filter(
        (libro) =>
          (
            libro.estado === 'Activo' &&
            libro.tipoMaterial !== 'Informe de residencias'
          ) ||
          libro.id === prestamoInicial?.idMaterial,
      ),
    [libros, prestamoInicial],
  )

  const resultadosMateriales = useMemo(() => {
    const busqueda = normalizarTexto(busquedaMaterial)

    if (busqueda.length < 2) return []

    return materialesPrestables
      .filter((libro) => {
        const camposBusqueda = [
          libro.titulo,
          ...(libro.autores ?? []),
          libro.isbn ?? '',
          libro.claveInterna ?? '',
        ]

        return camposBusqueda.some((campo) =>
          normalizarTexto(campo).includes(busqueda),
        )
      })
      .slice(0, 10)
  }, [busquedaMaterial, materialesPrestables])

  const materialActual = materialesPrestables.find(
    (libro) => libro.id === materialSeleccionado,
  )

  const ejemplaresDisponibles = useMemo(() => {
    if (!materialActual) return []

    return (materialActual.ejemplares ?? []).filter(
      (ejemplar) =>
        ejemplar.estado === 'Disponible' ||
        (
          materialActual.id === prestamoInicial?.idMaterial &&
          ejemplar.id === prestamoInicial?.idEjemplar
        ),
    )
  }, [materialActual, prestamoInicial])

  const ejemplarActual: Ejemplar | undefined =
    ejemplaresDisponibles.find(
      (ejemplar) => ejemplar.id === Number(ejemplarSeleccionado),
    )

  const tieneEjemplares =
    (materialActual?.ejemplares?.length ?? 0) > 0

  const materialSinEjemplares =
    Boolean(materialActual) && !tieneEjemplares

  const materialSinDisponibilidad =
    Boolean(materialActual) &&
    tieneEjemplares &&
    ejemplaresDisponibles.length === 0

  const esVisitante =
    usuarioSeleccionado?.tipoUsuario === 'Visitante'

  const esPrestamoEnSala = esVisitante
    ? !autorizarSalida
    : tipoPrestamo === 'Préstamo en sala'

  const seleccionarUsuario = (usuario: Usuario) => {
    setUsuarioSeleccionado(usuario)
    setBusquedaUsuario('')
    setAutorizarSalida(false)
    setResponsableAutorizacion('')

    setTipoPrestamo('Préstamo en sala')
    setFechaDevolucion(fechaPrestamo)
  }

  const seleccionarMaterial = (material: Libro) => {
    setMaterialSeleccionado(material.id)
    setBusquedaMaterial('')
    setEjemplarSeleccionado('')
  }

  const quitarMaterial = () => {
    setMaterialSeleccionado(null)
    setBusquedaMaterial('')
    setEjemplarSeleccionado('')
  }

  const limpiarFormulario = () => {
    setUsuarioSeleccionado(null)
    setBusquedaUsuario('')
    setMaterialSeleccionado(null)
    setBusquedaMaterial('')
    setEjemplarSeleccionado('')
    setResponsable('')
    setFechaPrestamo(obtenerFechaLocal())
    setFechaDevolucion('')
    setTipoPrestamo('Préstamo en sala')
    setAutorizarSalida(false)
    setResponsableAutorizacion('')
    setEstadoFisico('Bueno')
    setObservaciones('')
  }

  const manejarEnvio = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    // Verificar nuevamente el permiso antes de enviar.
    if (!puedeGuardar) {
      mostrarError(
        esEdicion
          ? 'No tienes permiso para editar préstamos. Solicita autorización al administrador.'
          : 'No tienes permiso para registrar préstamos. Solicita autorización al administrador.',
      )
      return
    }

    if (!usuarioSeleccionado) {
      mostrarError('Selecciona un usuario.')
      return
    }

    if (
      usuarioSeleccionado.estado !== 'Activo' &&
      usuarioSeleccionado.id !== prestamoInicial?.usuario.id
    ) {
      mostrarError(
        'No se pueden registrar préstamos a usuarios inactivos.',
      )
      return
    }

    if (!materialActual) {
      mostrarError('Busca y selecciona un material del catálogo.')
      return
    }

    if (
      materialActual.estado !== 'Activo' &&
      materialActual.id !== prestamoInicial?.idMaterial
    ) {
      mostrarError('No se pueden prestar materiales inactivos.')
      return
    }

    if (
      materialActual.tipoMaterial === 'Informe de residencias' &&
      materialActual.id !== prestamoInicial?.idMaterial
    ) {
      mostrarError(
        'Los informes de residencias solamente se pueden consultar dentro de la biblioteca.',
      )
      return
    }

    if (tieneEjemplares && !ejemplarActual) {
      mostrarError(
        'Selecciona un ejemplar disponible de este material.',
      )
      return
    }

    if (!responsable.trim()) {
      mostrarError(
        'Escribe el nombre del responsable que registra el préstamo.',
      )
      return
    }

    if (!fechaPrestamo) {
      mostrarError('Selecciona la fecha del préstamo.')
      return
    }

    if (!fechaDevolucion) {
      mostrarError('Selecciona la fecha esperada de devolución.')
      return
    }

    if (fechaDevolucion < fechaPrestamo) {
      mostrarError(
        'La fecha de devolución no puede ser anterior a la fecha del préstamo.',
      )
      return
    }

    if (
      esPrestamoEnSala &&
      fechaDevolucion !== fechaPrestamo
    ) {
      mostrarError(
        'Los préstamos en sala deben devolverse el mismo día en que se registran.',
      )
      return
    }

    if (
      esVisitante &&
      autorizarSalida &&
      !responsableAutorizacion.trim()
    ) {
      mostrarError(
        'Escribe el nombre de la encargada que autoriza la salida del material.',
      )
      return
    }

    const nombreCompleto = [
      usuarioSeleccionado.nombre,
      usuarioSeleccionado.apellido1,
      usuarioSeleccionado.apellido2,
    ]
      .filter(Boolean)
      .join(' ')

    const datosPrestamo: Omit<Prestamo, 'id' | 'estado'> = {
      usuario: {
        id: usuarioSeleccionado.id,
        matricula: usuarioSeleccionado.matricula,
        nombreCompleto,
        genero: usuarioSeleccionado.genero,
        tipoUsuario: usuarioSeleccionado.tipoUsuario,
        carreraArea: usuarioSeleccionado.carreraArea,
      },

      responsable: {
        id: prestamoInicial?.responsable.id ?? 1,
        nombreCompleto: responsable.trim(),
      },

      idMaterial: materialActual.id,
      idEjemplar: ejemplarActual?.id,
      codigoEjemplar: ejemplarActual?.codigo,
      tituloMaterial: materialActual.titulo,

      fechaPrestamo,
      fechaDevolucionEsperada: fechaDevolucion,

      tipoPrestamo: esVisitante
        ? autorizarSalida
          ? 'Préstamo externo'
          : 'Préstamo en sala'
        : tipoPrestamo,

      salidaVisitanteAutorizada:
        esVisitante && autorizarSalida,

      responsableAutorizacionSalida:
        esVisitante && autorizarSalida
          ? responsableAutorizacion.trim()
          : undefined,

      estadoFisicoMaterial: estadoFisico,
      observaciones: observaciones.trim(),
    }

    const guardadoCorrectamente = onSubmit(datosPrestamo)

    if (guardadoCorrectamente) {
      limpiarFormulario()
    }
  }

  const claseInput =
    'w-full rounded-lg border border-[#C8D8E7] bg-white px-4 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const claseLabel =
    'mb-2 block text-sm font-medium text-gray-700'

  if (!puedeGuardar) {
    return (
      <section className="rounded-xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-[#193C2A]">
          Acceso no autorizado
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {esEdicion
            ? 'No tienes permiso para editar préstamos.'
            : 'No tienes permiso para registrar préstamos.'}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Solicita autorización al administrador del sistema.
        </p>

        {esEdicion && onCancelarEdicion && (
          <button
            type="button"
            onClick={onCancelarEdicion}
            className="mt-5 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Volver
          </button>
        )}
      </section>
    )
  }

  return (
    <form
      onSubmit={manejarEnvio}
      className="space-y-6 rounded-xl border border-[#B8D0E3] bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          {prestamoInicial ? 'Editar préstamo' : 'Registrar préstamo'}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {prestamoInicial
            ? 'Modifica los datos del préstamo y guarda los cambios.'
            : 'Busca al usuario y el material que deseas prestar.'}
        </p>
      </div>

      {/* BUSCAR USUARIO */}
      <div className="relative">
        <label className={claseLabel}>
          Buscar usuario
        </label>

        <input
          type="text"
          value={busquedaUsuario}
          onChange={(evento) => {
            setBusquedaUsuario(evento.target.value)
            setUsuarioSeleccionado(null)
            setAutorizarSalida(false)
            setResponsableAutorizacion('')
            setTipoPrestamo('Préstamo en sala')
          }}
          placeholder="Matrícula o nombre del usuario"
          className={claseInput}
        />

        {busquedaUsuario.trim() !== '' && (
          <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-[#B8D0E3] bg-white shadow-lg">
            {usuariosEncontrados.length > 0 ? (
              usuariosEncontrados.map((usuario) => (
                <button
                  key={usuario.id}
                  type="button"
                  onClick={() => seleccionarUsuario(usuario)}
                  className="block w-full border-b border-[#DCE7EF] px-4 py-3 text-left hover:bg-blue-50"
                >
                  <span className="block font-medium text-gray-800">
                    {usuario.nombre} {usuario.apellido1}{' '}
                    {usuario.apellido2}
                  </span>

                  <span className="text-sm text-gray-500">
                    {usuario.matricula} · {usuario.tipoUsuario}
                  </span>
                </button>
              ))
            ) : (
              <p className="p-3 text-sm text-gray-500">
                No se encontraron usuarios.
              </p>
            )}
          </div>
        )}
      </div>

      {usuarioSeleccionado && (
        <div className="rounded-lg border border-[#B8D0E3] bg-blue-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-blue-900">
              Datos del usuario
            </h3>

            <button
              type="button"
              onClick={() => {
                setUsuarioSeleccionado(null)
                setAutorizarSalida(false)
                setResponsableAutorizacion('')
                setTipoPrestamo('Préstamo en sala')
              }}
              className="text-sm text-red-600 hover:underline"
            >
              Quitar
            </button>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <p>
              <strong>Nombre:</strong> {usuarioSeleccionado.nombre}{' '}
              {usuarioSeleccionado.apellido1}{' '}
              {usuarioSeleccionado.apellido2}
            </p>

            <p>
              <strong>Matrícula:</strong> {usuarioSeleccionado.matricula}
            </p>

            <p>
              <strong>Tipo:</strong> {usuarioSeleccionado.tipoUsuario}
            </p>

            <p>
              <strong>Género:</strong> {usuarioSeleccionado.genero}
            </p>

            <p className="sm:col-span-2">
              <strong>Carrera / Área:</strong>{' '}
              {usuarioSeleccionado.carreraArea}
            </p>
          </div>
        </div>
      )}

      {/* AUTORIZACIÓN DE SALIDA PARA VISITANTES */}
      {esVisitante && (
        <div className="space-y-4 rounded-lg border border-[#E9C98A] bg-amber-50 p-4">
          <div>
            <h3 className="font-semibold text-amber-900">
              Autorización de salida para visitante
            </h3>

            <p className="mt-1 text-sm text-amber-800">
              Los visitantes solamente pueden utilizar materiales
              dentro de la biblioteca, a menos que la encargada
              autorice su salida.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={autorizarSalida}
              onChange={(evento) => {
                const autorizado = evento.target.checked

                setAutorizarSalida(autorizado)
                setResponsableAutorizacion('')

                setTipoPrestamo(
                  autorizado
                    ? 'Préstamo externo'
                    : 'Préstamo en sala',
                )

                if (!autorizado) {
                  setFechaDevolucion(fechaPrestamo)
                }
              }}
              className="mt-1 h-4 w-4"
            />

            <span className="text-sm font-medium text-amber-900">
              Autorizar que el visitante se lleve el material
              fuera de la biblioteca.
            </span>
          </label>

          {autorizarSalida && (
            <div>
              <label className={claseLabel}>
                Encargada que autoriza la salida
              </label>

              <input
                type="text"
                value={responsableAutorizacion}
                onChange={(evento) =>
                  setResponsableAutorizacion(evento.target.value)
                }
                placeholder="Nombre de la encargada que autoriza"
                required
                className={claseInput}
              />
            </div>
          )}

          {!autorizarSalida && (
            <p className="rounded-lg border border-[#E9C98A] bg-white p-3 text-sm text-amber-800">
              <strong>Préstamo en sala:</strong> el material
              deberá devolverse el mismo día.
            </p>
          )}
        </div>
      )}

      {/* BUSCAR MATERIAL */}
      <div className="relative">
        <label className={claseLabel}>
          Buscar material
        </label>

        {!materialActual ? (
          <>
            <input
              type="text"
              value={busquedaMaterial}
              onChange={(evento) =>
                setBusquedaMaterial(evento.target.value)
              }
              placeholder="Título, autor, ISBN o clave interna..."
              className={claseInput}
            />

            <p className="mt-1 text-xs text-gray-500">
              Escribe al menos 2 caracteres. Se mostrarán máximo 10 resultados.
            </p>

            {busquedaMaterial.trim().length >= 2 && (
              <div className="absolute z-20 mt-1 max-h-80 w-full overflow-y-auto rounded-lg border border-[#B8D0E3] bg-white shadow-lg">
                {resultadosMateriales.length > 0 ? (
                  resultadosMateriales.map((material) => {
                    const totalEjemplares =
                      material.ejemplares?.length ?? 0

                    const disponibles = (
                      material.ejemplares ?? []
                    ).filter(
                      (ejemplar) => ejemplar.estado === 'Disponible',
                    ).length

                    const esMaterialActual =
                      material.id === prestamoInicial?.idMaterial

                    const sinDisponibilidad =
                      totalEjemplares > 0 &&
                      disponibles === 0 &&
                      !esMaterialActual

                    return (
                      <button
                        key={material.id}
                        type="button"
                        disabled={sinDisponibilidad}
                        onClick={() => seleccionarMaterial(material)}
                        className="block w-full border-b border-[#DCE7EF] px-4 py-3 text-left hover:bg-blue-50 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
                      >
                        <span className="block font-medium text-gray-800">
                          {material.titulo}
                        </span>

                        <span className="mt-1 block text-sm text-gray-500">
                          {material.autores?.join(', ') ||
                            'Autor no registrado'}
                        </span>

                        <span className="mt-1 block text-xs text-gray-500">
                          Clave: {material.claveInterna}
                          {material.isbn
                            ? ` · ISBN: ${material.isbn}`
                            : ''}
                        </span>

                        <span className="mt-1 block text-xs text-gray-500">
                          Ubicación: {formatearUbicacion(material.ubicacion)}
                        </span>

                        <span
                          className={`mt-1 block text-xs font-medium ${
                            sinDisponibilidad
                              ? 'text-red-600'
                              : totalEjemplares === 0
                                ? 'text-blue-600'
                                : 'text-green-600'
                          }`}
                        >
                          {totalEjemplares === 0
                            ? 'Sin ejemplares registrados · Puede prestarse'
                            : sinDisponibilidad
                              ? 'Sin ejemplares disponibles'
                              : `${disponibles} ejemplar(es) disponible(s)`}
                        </span>
                      </button>
                    )
                  })
                ) : (
                  <p className="p-4 text-sm text-gray-500">
                    No se encontraron materiales con esa búsqueda.
                  </p>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-lg border border-[#B8D0E3] bg-blue-50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-blue-900">
                  {materialActual.titulo}
                </p>

                <p className="mt-1 text-sm text-blue-800">
                  {materialActual.autores?.join(', ') ||
                    'Autor no registrado'}
                </p>

                <p className="mt-1 text-xs text-blue-700">
                  Clave: {materialActual.claveInterna}
                </p>

                <p className="mt-1 text-xs text-blue-700">
                  Tipo: {materialActual.tipoMaterial}
                </p>

                <div className="mt-3 rounded-lg border border-[#B8D0E3] bg-white p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Ubicación de referencia
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formatearUbicacion(materialActual.ubicacion)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={quitarMaterial}
                className="shrink-0 text-sm text-red-600 hover:underline"
              >
                Cambiar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* EJEMPLARES */}
      {materialActual && materialSinEjemplares && (
        <div className="rounded-lg border border-[#B8D0E3] bg-blue-50 p-4">
          <p className="font-medium text-blue-900">
            Material sin ejemplares registrados
          </p>

          <p className="mt-1 text-sm text-blue-800">
            Puedes registrar el préstamo directamente con los datos
            del material. No necesitas seleccionar un código de ejemplar.
          </p>
        </div>
      )}

      {materialActual && tieneEjemplares && (
        <div className="space-y-3">
          <div>
            <label className={claseLabel}>
              Seleccionar ejemplar disponible
            </label>

            <select
              value={ejemplarSeleccionado}
              onChange={(evento) =>
                setEjemplarSeleccionado(evento.target.value)
              }
              required
              className={claseInput}
            >
              <option value="">
                Selecciona un ejemplar
              </option>

              {ejemplaresDisponibles.map((ejemplar) => (
                <option key={ejemplar.id} value={ejemplar.id}>
                  {ejemplar.codigo} — {formatearUbicacion(ejemplar.ubicacion)}
                </option>
              ))}
            </select>
          </div>

          {ejemplarActual && (
            <div className="rounded-lg border border-[#B8DCC5] bg-green-50 p-4">
              <p className="font-semibold text-green-900">
                Ejemplar seleccionado: {ejemplarActual.codigo}
              </p>

              <p className="mt-1 text-sm text-green-800">
                <strong>Ubicación exacta:</strong>{' '}
                {formatearUbicacion(ejemplarActual.ubicacion)}
              </p>

              <p className="mt-1 text-xs text-green-700">
                Este es el ejemplar asociado al préstamo.
              </p>
            </div>
          )}

          {materialSinDisponibilidad && (
            <p className="rounded-lg border border-[#E9C98A] bg-amber-50 p-3 text-sm text-amber-800">
              Este material tiene ejemplares registrados, pero ninguno
              está disponible actualmente.
            </p>
          )}
        </div>
      )}

      {/* FECHAS */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={claseLabel}>
            Fecha de préstamo
          </label>

          <input
            type="date"
            value={fechaPrestamo}
            onChange={(evento) => {
              const nuevaFecha = evento.target.value
              setFechaPrestamo(nuevaFecha)

              if (esPrestamoEnSala) {
                setFechaDevolucion(nuevaFecha)
              }
            }}
            required
            className={claseInput}
          />
        </div>

        <div>
          <label className={claseLabel}>
            Fecha esperada de devolución
          </label>

          <input
            type="date"
            value={fechaDevolucion}
            onChange={(evento) =>
              setFechaDevolucion(evento.target.value)
            }
            min={fechaPrestamo}
            max={esPrestamoEnSala ? fechaPrestamo : undefined}
            required
            className={claseInput}
          />

          {esPrestamoEnSala && (
            <p className="mt-1 text-xs text-amber-700">
              Los préstamos en sala deben devolverse el mismo día.
            </p>
          )}
        </div>
      </div>

      {/* TIPO Y ESTADO FÍSICO */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={claseLabel}>
            Tipo de préstamo
          </label>

          {esVisitante ? (
            <div className="rounded-lg border border-[#D8DDE3] bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
              {autorizarSalida
                ? 'Préstamo externo autorizado'
                : 'Préstamo en sala'}
            </div>
          ) : (
            <select
              value={tipoPrestamo}
              onChange={(evento) => {
                const nuevoTipo = evento.target.value
                setTipoPrestamo(nuevoTipo)

                if (nuevoTipo === 'Préstamo en sala') {
                  setFechaDevolucion(fechaPrestamo)
                }
              }}
              className={claseInput}
            >
              <option value="Préstamo en sala">
                Préstamo en sala
              </option>

              <option value="Préstamo externo">
                Préstamo externo
              </option>
            </select>
          )}
        </div>

        <div>
          <label className={claseLabel}>
            Estado físico del material
          </label>

          <select
            value={estadoFisico}
            onChange={(evento) =>
              setEstadoFisico(
                evento.target.value as EstadoFisicoPrestamo,
              )
            }
            className={claseInput}
          >
            <option value="Bueno">Bueno</option>
            <option value="Regular">Regular</option>
            <option value="Dañado">Dañado</option>
          </select>
        </div>
      </div>

      {/* RESPONSABLE */}
      <div>
        <label className={claseLabel}>
          Responsable que registra
        </label>

        <input
          type="text"
          value={responsable}
          onChange={(evento) => setResponsable(evento.target.value)}
          placeholder="Nombre del encargado"
          required
          className={claseInput}
        />
      </div>

      {/* OBSERVACIONES */}
      <div>
        <label className={claseLabel}>
          Observaciones
        </label>

        <textarea
          value={observaciones}
          onChange={(evento) => setObservaciones(evento.target.value)}
          rows={3}
          placeholder="Observaciones adicionales..."
          className={claseInput}
        />
      </div>

      {/* BOTONES */}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={
            !usuarioSeleccionado ||
            !materialActual ||
            materialSinDisponibilidad ||
            (tieneEjemplares && !ejemplarSeleccionado) ||
            !puedeGuardar
          }
          className="rounded-lg bg-[#315F86] px-6 py-2.5 font-medium text-white transition hover:bg-[#274D6D] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {prestamoInicial ? 'Guardar cambios' : 'Registrar préstamo'}
        </button>

        {prestamoInicial && (
          <button
            type="button"
            onClick={onCancelarEdicion}
            className="rounded-lg border border-gray-300 px-6 py-2.5 font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Cancelar edición
          </button>
        )}
      </div>
    </form>
  )
}
