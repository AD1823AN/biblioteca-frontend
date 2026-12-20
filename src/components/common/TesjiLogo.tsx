
import tesjiLogo from '../../assets/tesji-logo.png'

interface TesjiLogoProps {
  className?: string
}

export function TesjiLogo({ className = '' }: TesjiLogoProps) {
  return (
    <img
      src={tesjiLogo}
      alt="Logotipo del Tecnológico de Estudios Superiores de Jilotepec"
      className={className}
    />
  )
}
