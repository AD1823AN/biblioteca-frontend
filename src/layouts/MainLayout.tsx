
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { Sidebar } from '../components/navigation/Sidebar'
import { Header } from '../components/navigation/Header'

const pageTitles: Record<string, string> = {
  '/dashboard': 'Panel principal',
  '/accesos': 'Control de acceso',
  '/usuarios': 'Gestión de usuarios',
  '/actividades': 'Actividades realizadas',
  '/libros': 'Catálogo bibliográfico',
  '/inventario': 'Inventario',
  '/donaciones': 'Donaciones',
  '/prestamos': 'Préstamos',
  '/devoluciones': 'Devoluciones y renovaciones',
  '/adeudos': 'Adeudos y alertas',
  '/reportes': 'Reportes e historial',
  '/solicitudes': 'Solicitud de material',
  '/configuracion': 'Configuración del sistema',
  '/configuracion/cuentas': 'Cuentas del sistema',
  '/configuracion/permisos': 'Roles y permisos',
}

const pageDescriptions: Record<string, string> = {
  '/dashboard':
    'Consulta el estado y la actividad de la biblioteca.',

  '/accesos':
    'Consulta las personas dentro de la biblioteca y registra sus entradas y salidas.',

  '/usuarios':
    'Consulta y administra los usuarios de la biblioteca.',

  '/actividades':
    'Registra y consulta las actividades de los usuarios dentro de la biblioteca.',

  '/libros':
    'Registra, consulta y administra los materiales de la biblioteca.',

  '/inventario':
    'Consulta las existencias, controla los materiales bibliográficos y registra los movimientos del inventario.',

  '/donaciones':
    'Registro y administración de materiales recibidos.',

  '/prestamos':
    'Registra préstamos, consulta movimientos y administra devoluciones.',

  '/devoluciones':
    'Consulta los préstamos pendientes, registra devoluciones y realiza renovaciones.',

  '/adeudos':
    'Consulta los préstamos próximos a vencer y los adeudos pendientes de la biblioteca.',

  '/reportes':
    'Consulta, revisa y exporta la información de la biblioteca.',

  '/solicitudes':
    'Registra solicitudes de materiales bibliográficos que los usuarios necesitan para sus actividades académicas.',

  '/configuracion':
    'Administra las cuentas, roles y permisos de acceso al sistema.',

  '/configuracion/cuentas':
    'Registra y administra las cuentas del personal autorizado para utilizar el sistema.',

  '/configuracion/permisos':
    'Define los permisos de visualización, registro, edición y eliminación para cada cuenta.',
}

export function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  const pageTitle =
    pageTitles[location.pathname] ?? 'Biblioteca TESJI'

  const pageDescription =
    pageDescriptions[location.pathname] ??
    'Sistema de control y gestión de la biblioteca.'

  const toggleSidebar = () => {
    setCollapsed((previous) => !previous)
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-background)]">
      <Sidebar collapsed={collapsed} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onToggleSidebar={toggleSidebar} />

        <main className="relative isolate flex-1 overflow-hidden bg-[var(--color-background)] p-4 md:p-7 lg:p-8">

          {/* Decoración permanente del fondo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-28 top-12 z-0 h-80 w-80 rounded-full border-[42px] border-[#8DBB91]/25"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-28 top-[18%] z-0 h-96 w-96 rounded-full border-[48px] border-[#A7CDA7]/25"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 top-[58%] z-0 h-64 w-64 rounded-full border-[35px] border-[#9DBFAD]/25"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[-150px] left-[42%] z-0 h-96 w-96 rounded-full border-[44px] border-[#B8D4A4]/25"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[12%] right-[8%] z-0 h-56 w-56 rounded-full border-[30px] border-[#8DBB91]/20"
          />

          {/* Contenido de los módulos */}
          <div className="relative z-10 mx-auto w-full max-w-7xl space-y-7">

            {/* Encabezado compartido */}
            <section className="relative isolate overflow-hidden rounded-2xl border border-[#D5E3D3] bg-gradient-to-r from-white via-[#F4F8F1] to-[#E4EFE3] px-6 py-6 shadow-sm sm:px-8">

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-24 -z-10 h-64 w-64 rounded-full border-[35px] border-[#A9C9A8]/25"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 right-32 -z-10 h-64 w-64 rounded-full border-[28px] border-[#8DB99A]/20"
              />

              <div className="relative">
                <h1 className="text-2xl font-bold tracking-tight text-[#244A35] sm:text-3xl">
                  {pageTitle}
                </h1>

                <p className="mt-2 text-sm text-[#718075] sm:text-base">
                  {pageDescription}
                </p>
              </div>
            </section>

            <Outlet />
          </div>
        </main>

        <footer className="border-t border-[#DFE7DC] bg-white px-5 py-4 text-center text-xs text-[#718075]">
          Tecnológico de Estudios Superiores de Jilotepec
        </footer>
      </div>
    </div>
  )
}
