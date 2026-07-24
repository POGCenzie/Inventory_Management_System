import { Bell, Building2, LogOut, Menu, Search } from 'lucide-react'
import { useState } from 'react'
import { useUiStore } from '../../store/ui-store'
import { useAuthStore } from '../../store/auth-store'
import { pageTitles } from './nav-config'
import { NotificationDrawer } from './NotificationDrawer'
import { useNotificationStore } from '../../store/notification-store'
import { ThemeToggle } from '../ui/ThemeToggle'

export function Topbar() {
  const { activePage, setMobileNav, setCommandOpen } = useUiStore()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const unreadNotifications = useNotificationStore(state => state.items.filter(item => !item.read).length)
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center border-b bg-canvas/90 px-4 backdrop-blur-xl sm:px-6">
      <button className="icon-button mr-2 lg:hidden" onClick={() => setMobileNav(true)}><Menu size={19} /></button>
      <div className="hidden md:block"><span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Workspace</span><h2 className="text-xs font-bold">{pageTitles[activePage]}</h2></div>
      <button className="ml-0 flex h-9 w-10 items-center justify-center rounded-lg border bg-white text-slate-400 md:ml-8 md:w-[330px] md:justify-start md:px-3" onClick={() => setCommandOpen(true)}>
        <Search size={15} /><span className="ml-2 hidden flex-1 text-left text-[10px] md:block">Search products, batches, rooms or movements…</span><kbd className="hidden rounded border bg-slate-50 px-1.5 py-0.5 font-mono text-[8px] md:block">⌘ K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-1.5">
        <ThemeToggle />
        <button data-notification-trigger className="icon-button relative" onClick={() => setNotificationsOpen(value => !value)}><Bell size={17} />{unreadNotifications > 0 && <><i className="absolute right-2 top-2 size-1.5 rounded-full bg-rose-500 ring-2 ring-canvas" /><span className="sr-only">{unreadNotifications} unread notifications</span></>}</button>
        <span className="ml-1 hidden h-9 items-center gap-2 rounded-lg px-2 text-[10px] font-bold sm:flex"><Building2 size={15} className="text-brand" /> Main Building</span>
        <span className="hidden rounded-md border bg-white px-2 py-1.5 text-[8px] font-bold text-slate-600 md:inline">{user?.role}</span>
        <button className="icon-button" title="Sign out" onClick={logout}><LogOut size={16} /></button>
        <span className="ml-1 hidden items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[8px] font-extrabold tracking-wider text-emerald-700 xl:flex"><i className="size-1.5 rounded-full bg-emerald-600" /> LIVE</span>
      </div>
      <NotificationDrawer open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
    </header>
  )
}
