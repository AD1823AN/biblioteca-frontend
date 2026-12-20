
export interface DashboardMetric {
  id: string
  title: string
  value: string
  description: string
}

export type ActivityStatus =
  | 'Registrado'
  | 'Pendiente'
  | 'Devuelto'
  | 'Vencido'

export interface RecentActivity {
  id: string
  user: string
  action: string
  material: string
  date: string
  status: ActivityStatus
}
