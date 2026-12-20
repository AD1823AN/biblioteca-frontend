
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { NavLink } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  ClipboardList,
  FileBarChart,
  FilePlus,
  HandHeart,
  Home,
  LogIn,
  Package,
  Receipt,
  Undo2,
  Users,
  Settings,
} from 'lucide-react'

import type { ModuloSistema } from '../../types/auth.types'
import { TesjiLogo } from '../common/TesjiLogo'

interface SidebarProps {
  collapsed: boolean
}

const CLAVE_PRESTAMOS = 'biblioteca_prestamos'
const EVENTO_PRESTAMOS_ACTUALIZADOS =
  'biblioteca:prestamos-actualizados'

const navigationItems = [
  { label: 'Panel principal', path: '/dashboard', icon: Home },
  { label: 'Control de acceso', path: '/accesos', icon: LogIn },
  { label: 'Gestión de usuarios', path: '/usuarios', icon: Users },
  { label: 'Actividades realizadas', path: '/actividades', icon: Activity },
  { label: 'Catálogo bibliográfico', path: '/libros', icon: BookOpen },
  { label: 'Inventario', path: '/inventario', icon: Package },
  { label: 'Donaciones', path: '/donaciones', icon: HandHeart },
  { label: 'Préstamos', path: '/prestamos', icon: ClipboardList },
  {
    label: 'Devoluciones y renovaciones',
    path: '/devoluciones',
    icon: Undo2,
  },
  { label: 'Adeudos y alertas', path: '/adeudos', icon: Receipt },
  { label: 'Reportes e historial', path: '/reportes', icon: FileBarChart },
  { label: 'Solicitud de material', path: '/solicitudes', icon: FilePlus },
  { label: 'Configuración', path: '/configuracion', icon: Settings },
]

const modulosPorRuta: Record<string, ModuloSistema> = {
  '/dashboard': 'dashboard',
  '/accesos': 'accesos',
  '/usuarios': 'usuarios',
  '/actividades': 'actividades',
  '/libros': 'libros',
  '/inventario': 'inventario',
  '/donaciones': 'donaciones',
  '/prestamos': 'prestamos',
  '/devoluciones': 'devoluciones',
  '/adeudos': 'adeudos',
  '/reportes': 'reportes',
  '/solicitudes': 'solicitudes',
  '/configuracion': 'configuracion',
}

interface PrestamoContador {
  estado: string
  fechaDevolucionEsperada: string
}

function obtenerFechaLocal(): string {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function leerCantidadAdeudos(): number {
  try {
    const guardados = localStorage.getItem(CLAVE_PRESTAMOS)

    if (!guardados) return 0

    const prestamos = JSON.parse(guardados) as PrestamoContador[]
    const hoy = obtenerFechaLocal()

    return prestamos.filter(
      (prestamo) =>
        (prestamo.estado === 'Prestado' ||
          prestamo.estado === 'Vencido') &&
        prestamo.fechaDevolucionEsperada < hoy,
    ).length
  } catch (error) {
    console.error('Error al calcular los adeudos:', error)
    return 0
  }
}

export function Sidebar({ collapsed }: SidebarProps) {
  const { esAdmin, tienePermiso } = useAuth()

  const [cantidadAdeudos, setCantidadAdeudos] =
    useState(leerCantidadAdeudos)

  // Mostrar únicamente los módulos autorizados para cada cuenta.
  const elementosVisibles = navigationItems.filter((item) => {
    const modulo = modulosPorRuta[item.path]

    if (!modulo) return false

    return esAdmin || tienePermiso(modulo, 'visualizar')
  })

  const actualizarAdeudos = useCallback(() => {
    setCantidadAdeudos(leerCantidadAdeudos())
  }, [])

  useEffect(() => {
    window.addEventListener(
      EVENTO_PRESTAMOS_ACTUALIZADOS,
      actualizarAdeudos,
    )

    window.addEventListener('storage', actualizarAdeudos)
    window.addEventListener('focus', actualizarAdeudos)

    return () => {
      window.removeEventListener(
        EVENTO_PRESTAMOS_ACTUALIZADOS,
        actualizarAdeudos,
      )

      window.removeEventListener('storage', actualizarAdeudos)
      window.removeEventListener('focus', actualizarAdeudos)
    }
  }, [actualizarAdeudos])

  return (
    <aside
      className={`relative isolate flex min-h-screen shrink-0 flex-col overflow-hidden bg-[#173F32] text-white transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Círculos decorativos del menú */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-28 -z-10 h-64 w-64 rounded-full border-[34px] border-[#A9D2B1]/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-44 -z-10 h-40 w-40 rounded-full border-[20px] border-[#B9DDBE]/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 -z-10 h-64 w-64 rounded-full border-[32px] border-[#A9D2B1]/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-36 -left-12 -z-10 h-36 w-36 rounded-full border-[18px] border-white/[0.06]"
      />

      {/* Encabezado */}
      <div
        className={`relative flex min-h-20 items-center border-b border-white/10 ${
          collapsed ? 'justify-center px-2' : 'gap-3 px-5'
        }`}
      >
        <TesjiLogo className="h-12 w-12 shrink-0" />

        {!collapsed && (
          <div>
            <h1 className="text-xl font-bold tracking-wide">
              Biblioteca
            </h1>
            <p className="text-sm text-[#C0D7C7]">
              TESJI Jilotepec
            </p>
          </div>
        )}
      </div>

      {/* Navegación */}
      <nav className="relative flex-1 px-2.5 py-6">
        {!collapsed && (
          <p className="mb-4 px-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#A7C1B0]">
            Menú principal
          </p>
        )}

        <ul className="flex flex-col gap-1.5">
          {elementosVisibles.map((item) => {
            const Icon = item.icon
            const esAdeudos = item.path === '/adeudos'

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `relative flex min-h-12 items-center rounded-lg text-[16px] leading-snug transition-all duration-200 ${
                      collapsed
                        ? 'justify-center px-2'
                        : 'gap-3.5 px-3.5 py-2'
                    } ${
                      isActive
                        ? 'bg-[#E1EEE4] font-semibold text-[#244A35] shadow-sm'
                        : 'text-white/90 hover:bg-white/[0.10] hover:text-white'
                    }`
                  }
                >
                  <Icon
                    size={21}
                    strokeWidth={1.8}
                    className="shrink-0"
                  />

                  {!collapsed && (
                    <>
                      <span className="min-w-0 flex-1">
                        {item.label}
                      </span>

                      {esAdeudos && (
                        <span
                          className={`flex min-w-6 shrink-0 items-center justify-center rounded-full px-2 py-1 text-xs font-bold tabular-nums ${
                            cantidadAdeudos > 0
                              ? 'bg-[#C66D5C] text-white'
                              : 'bg-white/15 text-current'
                          }`}
                        >
                          {cantidadAdeudos}
                        </span>
                      )}
                    </>
                  )}

                  {collapsed && esAdeudos && (
                    <span
                      className={`absolute right-0 top-0 flex h-5 min-w-5 -translate-y-1/4 translate-x-1/4 items-center justify-center rounded-full px-1 text-xs font-bold tabular-nums ${
                        cantidadAdeudos > 0
                          ? 'bg-[#C66D5C] text-white'
                          : 'bg-white/20 text-white'
                      }`}
                    >
                      {cantidadAdeudos}
                    </span>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Pie del menú */}
      <div className="relative border-t border-white/10 px-4 py-5">
        {!collapsed && (
          <p className="text-sm text-[#A7C1B0]">
            Sistema interno de biblioteca
          </p>
        )}
      </div>
    </aside>
  )
}
