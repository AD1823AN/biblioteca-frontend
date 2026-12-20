
import type {
  DashboardMetric,
  RecentActivity,
} from '../../types/dashboard.types'

export const dashboardMetrics: DashboardMetric[] = [
  {
    id: 'books',
    title: 'Títulos bibliográficos',
    value: '',
    description: 'Registros en el catálogo',
  },
  {
    id: 'copies',
    title: 'Ejemplares disponibles',
    value: '',
    description: 'Material disponible para préstamo',
  },
  {
    id: 'loans',
    title: 'Préstamos activos',
    value: '',
    description: 'Ejemplares actualmente prestados',
  },
  {
    id: 'overdue',
    title: 'Préstamos vencidos',
    value: '',
    description: 'Requieren seguimiento',
  },
  {
    id: 'users',
    title: 'Usuarios registrados',
    value: '',
    description: 'Personas registradas en biblioteca',
  },
  {
    id: 'access',
    title: 'Accesos de hoy',
    value: '',
    description: 'Entradas registradas durante el día',
  },
]

export const recentActivities: RecentActivity[] = [
  {
    id: 'ACT-001',
    user: 'María López',
    action: 'Préstamo',
    material: 'Introducción a la programación',
    date: '09:15',
    status: 'Registrado',
  },
  {
    id: 'ACT-002',
    user: 'Carlos Hernández',
    action: 'Devolución',
    material: 'Fundamentos de bases de datos',
    date: '09:32',
    status: 'Devuelto',
  },
  {
    id: 'ACT-003',
    user: 'Ana Martínez',
    action: 'Préstamo',
    material: 'Matemáticas discretas',
    date: '10:05',
    status: 'Registrado',
  },
  {
    id: 'ACT-004',
    user: 'José Ramírez',
    action: 'Seguimiento',
    material: 'Administración de proyectos',
    date: '10:20',
    status: 'Vencido',
  },
  {
    id: 'ACT-005',
    user: 'Laura Sánchez',
    action: 'Devolución',
    material: 'Diseño de interfaces',
    date: '10:45',
    status: 'Devuelto',
  },
]
