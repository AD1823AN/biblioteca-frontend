
import { Link } from 'react-router-dom'

import {
  BookPlus,
  ClipboardList,
  Search,
  UserPlus,
  ArrowUpRight,
} from 'lucide-react'

import { useAuth } from '../../../context/AuthContext'

import type { ModuloSistema } from '../../../types/auth.types'

interface QuickAction {
  title: string
  description: string
  path: string
  icon: typeof Search
  color: string
  cardBackground: string
  modulo: ModuloSistema
  permiso: 'visualizar' | 'registrar'
}

const quickActions: QuickAction[] = [
  {
    title: 'Buscar libro',
    description: 'Consultar el catálogo bibliográfico',
    path: '/libros',
    icon: Search,
    color: 'bg-[#A5D5AA] text-[#285C38]',
    cardBackground: 'bg-[#D5EBD5]',
    modulo: 'libros',
    permiso: 'visualizar',
  },
  {
    title: 'Registrar usuario',
    description: 'Agregar un usuario a la biblioteca',
    path: '/usuarios',
    icon: UserPlus,
    color: 'bg-[#A9C7EA] text-[#315783]',
    cardBackground: 'bg-[#D3E2F3]',
    modulo: 'usuarios',
    permiso: 'registrar',
  },
  {
    title: 'Nuevo préstamo',
    description: 'Registrar un préstamo de material',
    path: '/prestamos',
    icon: ClipboardList,
    color: 'bg-[#E5C36D] text-[#785316]',
    cardBackground: 'bg-[#F1E2B9]',
    modulo: 'prestamos',
    permiso: 'registrar',
  },
  {
    title: 'Registrar material',
    description: 'Agregar material al inventario',
    path: '/inventario',
    icon: BookPlus,
    color: 'bg-[#E5A99A] text-[#8E4033]',
    cardBackground: 'bg-[#F2D5CC]',
    modulo: 'inventario',
    permiso: 'registrar',
  },
]

export function QuickAccess() {
  const { tienePermiso } = useAuth()

  const accionesPermitidas = quickActions.filter((action) =>
    tienePermiso(action.modulo, action.permiso),
  )

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#294536]">
          Accesos rápidos
        </h2>

        <p className="mt-1 text-sm text-[#718075]">
          Accede directamente a las tareas más frecuentes.
        </p>
      </div>

      {accionesPermitidas.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {accionesPermitidas.map((action) => {
            const Icon = action.icon

            return (
              <Link
                key={action.path}
                to={action.path}
                className={`group relative flex min-h-[104px] items-center gap-3 overflow-hidden rounded-xl border border-[#D9E5D6] p-4 shadow-[0_2px_9px_rgba(39,65,45,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#ADCBAE] hover:shadow-md ${action.cardBackground}`}
              >
                {/* Círculo decorativo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full border-[15px] border-current opacity-[0.07] transition-transform duration-300 group-hover:scale-110"
                />

                {/* Icono */}
                <div
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${action.color}`}
                >
                  <Icon size={19} strokeWidth={1.8} />
                </div>

                {/* Información */}
                <div className="relative min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[#294536] transition-colors group-hover:text-[#347653]">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#718075]">
                    {action.description}
                  </p>
                </div>

                {/* Indicador */}
                <ArrowUpRight
                  size={16}
                  strokeWidth={1.7}
                  className="relative shrink-0 text-[#829B83] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                />
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-[#D9E5D6] bg-white px-5 py-6 text-center shadow-sm">
          <p className="text-sm font-medium text-[#526456]">
            No tienes accesos rápidos disponibles.
          </p>

          <p className="mt-1 text-xs text-[#829083]">
            El administrador puede asignarte permisos para utilizar estas funciones.
          </p>
        </div>
      )}
    </section>
  )
}
