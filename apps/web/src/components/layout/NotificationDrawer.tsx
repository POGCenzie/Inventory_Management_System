import { AlertTriangle, ArrowLeftRight, Box, Boxes, CheckCheck } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useUiStore } from '../../store/ui-store'
import { useNotificationStore } from '../../store/notification-store'
import { usePresence } from '../../hooks/use-presence'

interface NotificationDrawerProps { open: boolean; onClose: () => void }

const icons = {
  RECEIVED: Box,
  AT_RISK: AlertTriangle,
  OUT_OF_STOCK: Boxes,
  ROOM_MOVE: ArrowLeftRight,
}

export function NotificationDrawer({ open, onClose }: NotificationDrawerProps) {
  const panelRef = useRef<HTMLElement>(null)
  const openStockAction = useUiStore(state => state.openStockAction)
  const { items, markRead, markAllRead } = useNotificationStore()
  const unread = items.filter(item => !item.read).length
  const mounted = usePresence(open)

  useEffect(() => {
    if (!open) return
    const handleClick = (event: MouseEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('[data-notification-trigger]')) return
      if (!panelRef.current?.contains(target as Node)) onClose()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('click', handleClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('click', handleClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, open])

  if (!mounted) return null
  return createPortal(
    <>
      <div className="motion-backdrop pointer-events-none fixed inset-0 z-50 bg-black/20" data-state={open ? 'open' : 'closed'} aria-hidden="true" />
      <aside ref={panelRef} className="motion-popover fixed right-3 top-[58px] z-[60] w-[calc(100%-24px)] max-w-sm overflow-hidden rounded-xl border bg-white shadow-2xl" data-state={open ? 'open' : 'closed'}>
        <header className="flex items-center justify-between border-b px-4 py-3"><div><strong className="text-xs">Notifications</strong><small className="ml-2 text-[8px] text-slate-400">{unread} unread</small></div><button onClick={markAllRead} className="flex items-center gap-1 text-[9px] font-bold text-brand"><CheckCheck size={13} /> Mark all read</button></header>
        <div className="max-h-[450px] overflow-y-auto">
          {items.map(notification => {
            const Icon = icons[notification.kind]
            return <button key={notification.id} onClick={() => { markRead(notification.id); openStockAction(notification.targetAction); onClose() }} className={`flex w-full gap-3 border-b p-4 text-left last:border-0 hover:bg-slate-50 ${notification.read ? '' : 'bg-emerald-50/30'}`}><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${notification.kind === 'AT_RISK' || notification.kind === 'OUT_OF_STOCK' ? 'bg-amber-50 text-amber-700' : 'bg-brand-soft text-brand'}`}><Icon size={16} /></span><span className="min-w-0"><strong className="block text-[10px]">{notification.title}</strong><span className="mt-1 block text-[9px] leading-4 text-slate-500">{notification.description}</span><small className="mt-2 block text-[8px] text-slate-400">{notification.createdAt} · Click to take action</small></span>{!notification.read && <i className="mt-1 size-1.5 shrink-0 rounded-full bg-brand" />}</button>
          })}
        </div>
      </aside>
    </>,
    document.body,
  )
}
