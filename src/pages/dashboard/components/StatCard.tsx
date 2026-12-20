
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  accent: string
  iconBackground: string
  cardBackground: string
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
  iconBackground,
  cardBackground,
}: StatCardProps) {
  return (
    <article
      className={`relative overflow-hidden rounded-xl border border-white/70 p-5 shadow-[0_3px_12px_rgba(39,65,45,0.08)] transition duration-200 hover:-translate-y-1 hover:shadow-lg ${accent} ${cardBackground}`}
    >
      <div className="absolute left-0 top-0 h-full w-1.5 rounded-l-xl bg-current opacity-75" />

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#43594A]">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-[#203D2C]">
            {value}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm ${iconBackground}`}
        >
          <Icon size={23} strokeWidth={1.9} />
        </div>
      </div>

      <p className="mt-4 text-sm leading-5 text-[#526B59]">
        {description}
      </p>
    </article>
  )
}
