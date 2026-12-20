
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  LogOut,
  UserRound,
  ChevronDown,
} from 'lucide-react'

import { NotificationBell } from '../../components/common/notifications/NotificationBell'
import { useAuth } from '../../context/AuthContext'

interface HeaderProps {
  onToggleSidebar: () => void
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const navigate = useNavigate()
  const { usuario, cerrarSesion } = useAuth()

  const [menuAbierto, setMenuAbierto] = useState(false)

  const salir = () => {
    cerrarSesion()
    setMenuAbierto(false)
    navigate('/login', { replace: true })
  }

  return (
    <header className="relative z-30 flex min-h-20 items-center justify-between border-b border-[#DCE6D9] bg-white px-5 py-4 shadow-[0_2px_8px_rgba(39,65,45,0.06)] md:px-8">

      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label="Plegar o desplegar menú"
        title="Plegar o desplegar menú"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#B7C9B8] bg-[#E5EEE4] text-[#173F32] shadow-sm transition hover:border-[#668C70] hover:bg-[#D2E3D1] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#7398BD]"
      >
        <Menu size={23} strokeWidth={2.5} />
      </button>

      <div className="flex items-center gap-3">
        <NotificationBell />

        <div className="relative border-l border-[#E0E9DE] pl-3 sm:pl-4">
          <button
            type="button"
            onClick={() => setMenuAbierto((anterior) => !anterior)}
            aria-expanded={menuAbierto}
            className="flex items-center gap-2 rounded-xl px-2 py-2 transition hover:bg-[#F0F5EF] focus:outline-none focus:ring-2 focus:ring-[#7398BD]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A9C9A8] bg-[#DDEBDD] text-[#244A35]">
              <UserRound size={21} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-36 truncate text-sm font-bold text-[#355440]">
                {usuario?.nombre ?? 'Usuario'}
              </p>

              <p className="text-xs text-[#718075]">
                {usuario?.rol === 'ADMIN' ? 'Administrador' : 'Personal'}
              </p>
            </div>

            <ChevronDown
              size={17}
              className={`text-[#355440] transition-transform ${
                menuAbierto ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuAbierto && (
            <>
              <button
                type="button"
                aria-label="Cerrar menú de cuenta"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setMenuAbierto(false)}
              />

              <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-[#D5E3D3] bg-white shadow-xl">
                <div className="border-b border-[#E1E9DF] bg-[#F2F6F0] px-4 py-3">
                  <p className="truncate text-sm font-bold text-[#244A35]">
                    {usuario?.nombre}
                  </p>
                  <p className="text-xs text-[#718075]">
                    Cuenta: {usuario?.username}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={salir}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-[#963F35] transition hover:bg-[#FBEDEA]"
                >
                  <LogOut size={18} />
                  Cerrar sesión / Cambiar de cuenta
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
