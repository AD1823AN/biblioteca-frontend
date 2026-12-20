
import { BookIcon } from '../../../components/common/BookIcon'
import { TesjiLogo } from '../../../components/common/TesjiLogo'
import { LoginForm } from '../../../components/forms/LoginForm/LoginForm'

import '../../../styles/login.css'

export function LoginPage() {
  return (
    <main className="login-page">
      <div className="login-container">

        {/* Panel institucional */}
        <section className="login-brand">

          {/* Escudo institucional en la esquina */}
          <TesjiLogo className="login-brand-logo" />

          {/* Letras institucionales */}
          <div className="login-brand-content">
            <h1 className="login-brand-title">TESJI</h1>

            <p className="login-brand-acronym">
              J I L O T E P E C
            </p>

            <p className="login-brand-description">
              Tecnológico de Estudios Superiores de Jilotepec
            </p>
          </div>

          {/* Curvas decorativas */}
          <svg
            className="login-decoration"
            viewBox="0 0 190 520"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Franja verde intermedia */}
            <path
              d="M55 0
                 C20 125 20 390 60 520
                 L110 520
                 C65 390 65 125 110 0 Z"
              fill="#496644"
            />

            {/* Franja dorada */}
            <path
              d="M100 0
                 C65 125 65 390 105 520
                 L130 520
                 C90 390 90 125 130 0 Z"
              fill="#B6AE83"
            />

            {/* Fondo marfil del panel derecho */}
            <path
              d="M125 0
                 C85 125 85 390 125 520
                 L190 520
                 L190 0 Z"
              fill="#F8F7F2"
            />
          </svg>

          <div className="login-brand-bottom-line" />
        </section>

        {/* Panel de acceso */}
        <section className="login-access">
          <div className="login-access-content">

            <header className="login-heading">
              <div className="login-heading-icon">
                <span className="login-heading-line" />
                <BookIcon />
                <span className="login-heading-line" />
              </div>

              <p className="login-heading-subtitle">
                Sistema de Control de
              </p>

              <h2 className="login-heading-title">
                Biblioteca
              </h2>

              <div className="login-heading-footer">
                TESJI Jilotepec
              </div>
            </header>

            <LoginForm />

          </div>
        </section>

      </div>
    </main>
  )
}
