import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string
  change: string
  detail: string
  icon: LucideIcon
  tone?: 'green' | 'blue' | 'amber' | 'violet'
}

const tones = {
  green: 'bg-emerald-50 text-emerald-700',
  blue: 'bg-blue-50 text-blue-700',
  amber: 'bg-amber-50 text-amber-700',
  violet: 'bg-violet-50 text-violet-700',
}

export function MetricCard({ label, value, change, detail, icon: Icon, tone = 'green' }: MetricCardProps) {
  return (
    <section className="panel p-4">
      <div className="flex items-start justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</span>
        <span className={`grid size-8 place-items-center rounded-lg ${tones[tone]}`}><Icon size={16} /></span>
      </div>
      <div className="mt-4 flex items-end gap-2">
        <strong className="text-2xl tracking-[-.04em]">{value}</strong>
        <span className="mb-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">{change}</span>
      </div>
      <p className="mt-2 text-[10px] text-slate-400">{detail}</p>
    </section>
  )
}
