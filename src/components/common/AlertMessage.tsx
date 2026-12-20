
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from 'lucide-react'

export type AlertType = 'error' | 'warning' | 'success' | 'info'

interface AlertMessageProps {
  type: AlertType
  title: string
  message: string
  onClose: () => void
}

const alertStyles: Record<
  AlertType,
  {
    icon: typeof AlertTriangle
    iconColor: string
    iconBackground: string
    buttonColor: string
  }
> = {
  error: {
    icon: XCircle,
    iconColor: 'text-red-600',
    iconBackground: 'bg-red-50',
    buttonColor: 'bg-red-600 hover:bg-red-700',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    iconBackground: 'bg-amber-50',
    buttonColor: 'bg-amber-600 hover:bg-amber-700',
  },
  success: {
    icon: CheckCircle2,
    iconColor: 'text-green-600',
    iconBackground: 'bg-green-50',
    buttonColor: 'bg-green-700 hover:bg-green-800',
  },
  info: {
    icon: Info,
    iconColor: 'text-blue-600',
    iconBackground: 'bg-blue-50',
    buttonColor: 'bg-blue-600 hover:bg-blue-700',
  },
}

export default function AlertMessage({
  type,
  title,
  message,
  onClose,
}: AlertMessageProps) {
  const styles = alertStyles[type]
  const Icon = styles.icon

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-title"
        aria-describedby="alert-message"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl"
      >
        {/* CERRAR */}
        <div className="flex justify-end px-4 pt-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar alerta"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENIDO */}
        <div className="px-6 pb-6 text-center">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${styles.iconBackground}`}
          >
            <Icon
              size={32}
              className={styles.iconColor}
            />
          </div>

          <h2
            id="alert-title"
            className="mt-5 text-xl font-bold text-gray-800"
          >
            {title}
          </h2>

          <p
            id="alert-message"
            className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600"
          >
            {message}
          </p>

          {/* BOTÓN DE CONFIRMACIÓN */}
          <button
            type="button"
            onClick={onClose}
            className={`mt-6 w-full rounded-xl px-5 py-3 text-sm font-semibold text-white transition ${styles.buttonColor}`}
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  )
}
