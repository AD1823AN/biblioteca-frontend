
import type { ReactNode } from 'react'

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import {
  AuthProvider,
  useAuth,
} from '../context/AuthContext'

import type { ModuloSistema } from '../types/auth.types'

import { AuthLayout } from '../layouts/AuthLayout'
import { MainLayout } from '../layouts/MainLayout'

import { NotificacionesProvider } from '../context/NotificacionesContext'

import { LoginPage } from '../pages/auth/login/LoginPage'
import { DashboardPage } from '../pages/dashboard/DashboardPage'

import UsuariosPage from '../pages/usuarios/UsuariosPage'
import AccesosPage from '../pages/accesos/AccesosPage'
import ActividadesPage from '../pages/actividades/ActividadesPage'
import LibrosPage from '../pages/libros/LibrosPage'
import InventarioPage from '../pages/inventario/InventarioPage'
import DonacionesPage from '../pages/Donaciones/DonacionesPage'
import PrestamosPage from '../pages/prestamos/PrestamosPage'
import DevolucionesPage from '../pages/devoluciones/DevolucionesPage'
import AdeudosPage from '../pages/adeudos/AdeudosPage'
import ReportesPage from '../pages/reportes/ReportesPage'
import SolicitudesPage from '../pages/solicitudes/SolicitudesPage'

import ConfiguracionPage from '../pages/configuracion/ConfiguracionPage'
import CuentasPage from '../pages/configuracion/CuentasPage'
import PermisosPage from '../pages/configuracion/PermisosPage'

interface RutaProtegidaProps {
  children: ReactNode
  soloAdmin?: boolean
  modulo?: ModuloSistema
}

function RutaProtegida({
  children,
  soloAdmin = false,
  modulo,
}: RutaProtegidaProps) {
  const { autenticado, esAdmin, tienePermiso } = useAuth()

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  if (soloAdmin && !esAdmin) {
    return <Navigate to="/sin-acceso" replace />
  }

  if (modulo && !tienePermiso(modulo, 'visualizar')) {
    return <Navigate to="/sin-acceso" replace />
  }

  return <>{children}</>
}

function SinAccesoPage() {
  return (
    <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-[#D8DED8] bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
        <span className="text-3xl font-bold">!</span>
      </div>

      <h2 className="text-2xl font-bold text-[#244A35]">
        Acceso restringido
      </h2>

      <p className="mt-3 text-sm leading-6 text-gray-600">
        Tu cuenta no tiene autorización para consultar este módulo.
        Si necesitas acceder, solicita al administrador que revise tus permisos.
      </p>
    </div>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route
            element={
              <RutaProtegida>
                <NotificacionesProvider>
                  <MainLayout />
                </NotificacionesProvider>
              </RutaProtegida>
            }
          >
            <Route
              path="/dashboard"
              element={
                <RutaProtegida modulo="dashboard">
                  <DashboardPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/sin-acceso"
              element={<SinAccesoPage />}
            />

            <Route
              path="/usuarios"
              element={
                <RutaProtegida modulo="usuarios">
                  <UsuariosPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/accesos"
              element={
                <RutaProtegida modulo="accesos">
                  <AccesosPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/actividades"
              element={
                <RutaProtegida modulo="actividades">
                  <ActividadesPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/libros"
              element={
                <RutaProtegida modulo="libros">
                  <LibrosPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/inventario"
              element={
                <RutaProtegida modulo="inventario">
                  <InventarioPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/donaciones"
              element={
                <RutaProtegida modulo="donaciones">
                  <DonacionesPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/prestamos"
              element={
                <RutaProtegida modulo="prestamos">
                  <PrestamosPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/devoluciones"
              element={
                <RutaProtegida modulo="devoluciones">
                  <DevolucionesPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/adeudos"
              element={
                <RutaProtegida modulo="adeudos">
                  <AdeudosPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/reportes"
              element={
                <RutaProtegida modulo="reportes">
                  <ReportesPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/solicitudes"
              element={
                <RutaProtegida modulo="solicitudes">
                  <SolicitudesPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/configuracion"
              element={
                <RutaProtegida soloAdmin>
                  <ConfiguracionPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/configuracion/cuentas"
              element={
                <RutaProtegida soloAdmin>
                  <CuentasPage />
                </RutaProtegida>
              }
            />

            <Route
              path="/configuracion/permisos"
              element={
                <RutaProtegida soloAdmin>
                  <PermisosPage />
                </RutaProtegida>
              }
            />
          </Route>

          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
