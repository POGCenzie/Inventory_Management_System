import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { usePresence } from '../../hooks/use-presence'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

export function Drawer({ open, onClose, title, children }: DrawerProps) {
  const mounted = usePresence(open)
  if (!mounted) return null
  return createPortal(
    <>
      <button className="motion-backdrop fixed inset-0 z-[70] bg-[#06100b]/40 backdrop-blur-[2px]" data-state={open ? 'open' : 'closed'} onClick={onClose} aria-label="Close drawer" />
      <aside className="motion-drawer fixed inset-y-0 right-0 z-[80] w-full max-w-md border-l bg-white shadow-2xl" data-state={open ? 'open' : 'closed'}>
        <header className="flex h-16 items-center justify-between border-b px-5">
          <h2 className="font-bold">{title}</h2>
          <button className="icon-button" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="h-[calc(100%-4rem)] overflow-y-auto p-5">{children}</div>
      </aside>
    </>,
    document.body,
  )
}
