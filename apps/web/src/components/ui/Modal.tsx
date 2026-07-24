import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { usePresence } from '../../hooks/use-presence'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  width?: string
}

export function Modal({ open, onClose, title, description, children, width = 'max-w-3xl' }: ModalProps) {
  const mounted = usePresence(open)
  if (!mounted) return null
  return createPortal(
    <div className="motion-backdrop fixed inset-0 z-[90] flex items-center justify-center bg-[#06100b]/65 p-4 backdrop-blur-sm" data-state={open ? 'open' : 'closed'} onMouseDown={onClose}>
      <section className={`motion-dialog max-h-[92vh] w-full ${width} overflow-hidden rounded-2xl border bg-white shadow-2xl`} data-state={open ? 'open' : 'closed'} onMouseDown={event => event.stopPropagation()}>
        <header className="flex items-start justify-between border-b px-6 py-5">
          <div><h2 className="text-lg font-bold tracking-tight">{title}</h2>{description && <p className="mt-1 text-[11px] text-slate-500">{description}</p>}</div>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="max-h-[calc(92vh-80px)] overflow-y-auto">{children}</div>
      </section>
    </div>,
    document.body,
  )
}
