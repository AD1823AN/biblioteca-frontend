import { useEffect, useState } from 'react'

import {
  BookOpen,
  ClipboardList,
  Clock,
  Users,
  LogIn,
  LibraryBig,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'
import type { DashboardMetric } from '../../types/dashboard.types'

import { StatCard } from './components/StatCard'
import { QuickAccess } from './components/QuickAccess'
import { RecentActivityTable } from './components/RecentActivity'

import {
  dashboardMetrics,
  recentActivities,
} from '../../services/mocks/dashboard.mock'

import { obtenerMetricasDashboard } from '../../services/dashboard.service'

const metricIcons: Record<string, LucideIcon> = {
  books: BookOpen,
  copies: LibraryBig,
  loans: ClipboardList,
  overdue: Clock,
  users: Users,
  access: LogIn,
}

const metricColors: Record<
  string,
  {
    accent: string
    iconBackground: string
    cardBackground: string
  }
> = {
  books: {
    accent: 'text-[#285C38]',
    iconBackground: 'bg-[#A5D5AA] text-[#285C38]',
    cardBackground: 'bg-[#C5E5C7]',
  },
  copies: {
    accent: 'text-[#785316]',
    iconBackground: 'bg-[#E5C36D] text-[#785316]',
    cardBackground: 'bg-[#F0D99B]',
  },
  loans: {
    accent: 'text-[#315783]',
    iconBackground: 'bg-[#A9C7EA] text-[#315783]',
    cardBackground: 'bg-[#C4D9F1]',
  },
  overdue: {
    accent: 'text-[#8E4033]',
    iconBackground: 'bg-[#E5A99A] text-[#8E4033]',
    cardBackground: 'bg-[#F0C5B9]',
  },
  users: {
    accent: 'text-[#64427E]',
    iconBackground: 'bg-[#C4A8DD] text-[#64427E]',
    cardBackground: 'bg-[#DCC8EB]',
  },
  access: {
    accent: 'text-[#286354]',
    iconBackground: 'bg-[#91CFB8] text-[#286354]',
    cardBackground: 'bg-[#B9E0D0]',
  },
}

export function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetric[]>(
    dashboardMetrics,
  )

  useEffect(() => {
    const actualizarMetricas = () => {
      setMetrics(obtenerMetricasDashboard())
    }

    actualizarMetricas()

    // Detecta cambios de localStorage desde otras pestañas.
    window.addEventListener('storage', actualizarMetricas)

    return () => {
      window.removeEventListener('storage', actualizarMetricas)
    }
  }, [])

  return (
    <section className="space-y-7">
      {/* Indicadores informativos */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metricIcons[metric.id]
          const colors = metricColors[metric.id]

          if (!Icon || !colors) return null

          return (
            <StatCard
              key={metric.id}
              title={metric.title}
              value={metric.value}
              description={metric.description}
              icon={Icon}
              accent={colors.accent}
              iconBackground={colors.iconBackground}
              cardBackground={colors.cardBackground}
            />
          )
        })}
      </div>

      {/* Accesos rápidos */}
      <QuickAccess />

      {/* Actividad reciente */}
      <RecentActivityTable activities={recentActivities} />
    </section>
  )
}