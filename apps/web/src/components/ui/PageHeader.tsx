import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-start">
      <div className="max-w-3xl">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-2 text-3xl font-bold tracking-[-.04em] text-ink sm:text-[38px]">{title}</h1>
        <p className="mt-2 text-xs leading-6 text-slate-500">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2 sm:pt-3">{actions}</div>}
    </header>
  )
}
