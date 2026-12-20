
import type { EstadoUsuario } from '../../../types/usuarios.types';

interface UserStatusBadgeProps {
  estado: EstadoUsuario;
}

export default function UserStatusBadge({
  estado,
}: UserStatusBadgeProps) {
  const estilos: Record<EstadoUsuario, string> = {
    Activo: 'bg-green-100 text-green-700',
    Inactivo: 'bg-gray-100 text-gray-600',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}
    >
      {estado}
    </span>
  );
}
