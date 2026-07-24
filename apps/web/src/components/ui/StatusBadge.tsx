import type { ReactNode } from 'react'

const tones: Record<string, string> = {
  Healthy: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Received: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Ready: 'bg-blue-50 text-blue-700 ring-blue-200',
  'In transit': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'Part received': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Low stock': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Expiring soon': 'bg-amber-50 text-amber-700 ring-amber-200',
  'At risk': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Out of stock': 'bg-rose-50 text-rose-700 ring-rose-200',
  Expired: 'bg-rose-50 text-rose-700 ring-rose-200',
  Quarantine: 'bg-slate-100 text-slate-700 ring-slate-300',
  Depleted: 'bg-slate-100 text-slate-700 ring-slate-300',
  Admin: 'bg-violet-50 text-violet-700 ring-violet-200',
  User: 'bg-blue-50 text-blue-700 ring-blue-200',
  Draft: 'bg-slate-100 text-slate-700 ring-slate-300',
}

export function StatusBadge({ children }: { children: ReactNode }) {
  const label = String(children)
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold ring-1 ring-inset ${tones[label] ?? 'bg-slate-50 text-slate-700 ring-slate-200'}`}>
      <i className="size-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  )
}
