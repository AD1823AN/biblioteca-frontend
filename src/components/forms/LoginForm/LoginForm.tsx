
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'

import type { LoginCredentials } from '../../../types/auth.types'
import { useAuth } from '../../../context/AuthContext'

export function LoginForm() {
  const navigate = useNavigate()
  const { iniciarSesion } = useAuth()

  const [credentials, setCredentials] = useState<LoginCredentials>({
    username: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target

    setCredentials((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const resultado = iniciarSesion(credentials)

    if (!resultado.correcto) {
      setError(resultado.mensaje)
      return
    }

    navigate('/dashboard', { replace: true })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="relative">
        <label htmlFor="username" className="sr-only">
          Usuario
        </label>

        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#193C2A]">
          <svg
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.2 0-7.5 2.2-7.5 5v1h15v-1c0-2.8-3.3-5-7.5-5Z" />
          </svg>
        </span>

        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          placeholder="Usuario"
          value={credentials.username}
          onChange={handleChange}
          required
          className="w-full rounded-xl border border-[#C9D2C6] bg-[#EAF0FA] py-3 pl-11 pr-5 text-base text-[#193C2A] outline-none transition placeholder:text-gray-600 focus:border-[#193C2A] focus:ring-2 focus:ring-[#193C2A]/15"
        />
      </div>

      <div className="relative">
        <label htmlFor="password" className="sr-only">
          Contraseña
        </label>

        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#193C2A]">
          <svg
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2ZM10 7a2 2 0 0 1 4 0v2h-4V7Zm3 8.7V18h-2v-2.3a2 2 0 1 1 2 0Z" />
          </svg>
        </span>

        <input
          id="password"
          name="password"
          type={mostrarPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Contraseña"
          value={credentials.password}
          onChange={handleChange}
          required
          className="w-full rounded-xl border border-[#C9D2C6] bg-[#EAF0FA] py-3 pl-11 pr-12 text-base text-[#193C2A] outline-none transition placeholder:text-gray-600 focus:border-[#193C2A] focus:ring-2 focus:ring-[#193C2A]/15"
        />

        <button
          type="button"
          onClick={() => setMostrarPassword((anterior) => !anterior)}
          aria-label={
            mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
          }
          title={
            mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
          }
          className="absolute inset-y-0 right-4 flex items-center text-[#355440] transition hover:text-[#102D20] focus:outline-none"
        >
          {mostrarPassword ? (
            <EyeOff size={21} />
          ) : (
            <Eye size={21} />
          )}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-[#E5B8B0] bg-[#FBEDEA] px-4 py-2.5 text-center text-sm text-[#963F35]"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        className="mx-auto mt-3 flex w-3/4 items-center justify-center gap-3 rounded-full bg-[#102D20] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#1D432D] focus:outline-none focus:ring-2 focus:ring-[#496644] focus:ring-offset-2"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path
            d="M10 17l5-5-5-5M15 12H3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        Ingresar
      </button>
    </form>
  )
}
