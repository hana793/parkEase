import type { LucideIcon } from 'lucide-react'

export type StatCardTone = 'blue' | 'indigo' | 'green' | 'orange' | 'purple' | 'emerald'

interface StatCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  tone: StatCardTone
}

const toneStyles: Record<StatCardTone, string> = {
  blue: 'bg-blue-50 text-blue-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  green: 'bg-green-50 text-green-600',
  orange: 'bg-orange-50 text-orange-600',
  purple: 'bg-purple-50 text-purple-600',
  emerald: 'bg-emerald-50 text-emerald-600',
}

function StatCard({ title, value, description, icon: Icon, tone }: StatCardProps) {
  return (
    <article className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#64748B]">{title}</p>
          <p className="mt-3 truncate text-2xl font-semibold tracking-tight text-[#0F172A]">
            {value}
          </p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone]}`}>
          <Icon aria-hidden="true" size={20} strokeWidth={1.9} />
        </span>
      </div>
      <p className="mt-3 text-xs text-[#64748B]">{description}</p>
    </article>
  )
}

export default StatCard