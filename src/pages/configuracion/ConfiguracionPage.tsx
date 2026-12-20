import { useNavigate } from 'react-router-dom'
import {
  UsersRound,
  ShieldCheck,
  ChevronRight,
  Settings,
} from 'lucide-react'

export default function ConfiguracionPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">

      <section className="rounded-2xl border border-[#D5E3D3] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#E3EEE5] p-3">
            <Settings size={27} className="text-[#285B43]" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#244A35]">
              Configuración del sistema
            </h2>

            <p className="mt-1 text-sm text-[#718075]">
              Administra las cuentas y los permisos de acceso a la
              Biblioteca TESJI.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">

        <button
          type="button"
          onClick={() => navigate('/configuracion/cuentas')}
          className="group rounded-2xl border border-[#C9DDCE] bg-[#E3EEE5] p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-[#5DA967] p-3">
              <UsersRound size={27} className="text-white" />
            </div>

            <ChevronRight
              className="text-[#285B43] transition group-hover:translate-x-1"
            />
          </div>

          <h3 className="mt-5 text-lg font-bold text-[#173F25]">
            Cuentas del sistema
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[#315943]">
            Registra nuevas cuentas, consulta usuarios del sistema
            y administra su estado de acceso.
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/configuracion/permisos')}
          className="group rounded-2xl border border-[#C6D8EA] bg-[#E1EAF4] p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-[#548CC7] p-3">
              <ShieldCheck size={27} className="text-white" />
            </div>

            <ChevronRight
              className="text-[#244A70] transition group-hover:translate-x-1"
            />
          </div>

          <h3 className="mt-5 text-lg font-bold text-[#173D69]">
            Roles y permisos
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[#244A70]">
            Asigna permisos para consultar y registrar información
            en los diferentes módulos.
          </p>
        </button>

      </div>
    </div>
  )
}