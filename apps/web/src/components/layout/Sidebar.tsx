import { ChevronRight, Layers3, PanelLeftClose, PanelLeftOpen, ShieldCheck, X } from 'lucide-react'
import { navGroups } from './nav-config'
import { useUiStore } from '../../store/ui-store'
import { useAuthStore } from '../../store/auth-store'

export function Sidebar() {
  const { activePage, setPage, sidebarCollapsed, toggleSidebar, mobileNavOpen, setMobileNav, setProfileOpen } = useUiStore()
  const user = useAuthStore(state => state.user)
  return (
    <>
      {mobileNavOpen && <button className="fixed inset-0 z-30 bg-black/45 lg:hidden" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden bg-brand-dark text-white transition-all duration-300 ${sidebarCollapsed ? 'w-[76px]' : 'w-[260px]'} ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-4">
          <button className="flex min-w-0 items-center gap-2.5" onClick={() => setPage('dashboard')}>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-emerald-900 bg-emerald-950/70 text-brand-bright"><Layers3 size={19} /></span>
            {!sidebarCollapsed && <span className="min-w-0 text-left leading-none"><strong className="block truncate text-sm">Stock-Ledgerable</strong><small className="mt-1.5 block text-[8px] uppercase tracking-[.16em] text-slate-500">Inventory system</small></span>}
          </button>
          <button className="ml-auto hidden size-8 place-items-center rounded-md text-slate-500 hover:bg-white/5 hover:text-white lg:grid" onClick={toggleSidebar}>
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
          <button className="ml-auto grid size-8 place-items-center lg:hidden" onClick={() => setMobileNav(false)}><X size={18} /></button>
        </div>

        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map(group => (
            <div className="mb-5" key={group.label}>
              {!sidebarCollapsed && <div className="mb-2 px-3 text-[8px] font-extrabold tracking-[.16em] text-slate-600">{group.label}</div>}
              {group.items.filter(item => !item.adminOnly || user?.role === 'Admin').map(item => {
                const Icon = item.icon
                const active = activePage === item.id
                return (
                  <button
                    key={item.id}
                    title={sidebarCollapsed ? item.label : undefined}
                    onClick={() => setPage(item.id)}
                    className={`relative mb-1 flex h-10 w-full items-center rounded-lg text-left transition ${sidebarCollapsed ? 'justify-center' : 'gap-3 px-3'} ${active ? 'bg-[#14251c] text-white' : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'}`}
                  >
                    <Icon size={17} className={active ? 'text-brand-bright' : ''} />
                    {!sidebarCollapsed && <><span className="text-[11px] font-semibold">{item.label}</span>{item.count && <em className="ml-auto rounded bg-white/5 px-1.5 py-0.5 text-[8px] not-italic">{item.count}</em>}{active && <i className="absolute right-1.5 h-4 w-[3px] rounded bg-brand-bright" />}</>}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          {!sidebarCollapsed && <div className="mb-2 rounded-lg border border-white/10 bg-white/[.035] p-3">
            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400"><i className="size-1.5 rounded-full bg-brand-bright shadow-[0_0_8px_#5bedaa]" /> LIVE INVENTORY <span className="ml-auto text-slate-600">v1.0</span></div>
            <div className="mt-2 flex items-center gap-2 text-[9px] text-slate-400"><ShieldCheck size={14} className="text-brand-bright" /> All systems operational</div>
          </div>}
          <button onClick={() => setProfileOpen(true)} title="Edit my profile" className={`flex h-11 w-full items-center rounded-lg hover:bg-white/5 ${sidebarCollapsed ? 'justify-center' : 'gap-2 px-2'}`}>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-950 text-[9px] font-bold text-emerald-300">{user?.name.split(' ').map(part => part[0]).join('').slice(0, 2) ?? 'SL'}</span>
            {!sidebarCollapsed && <><span className="min-w-0 text-left"><strong className="block truncate text-[10px] text-slate-300">{user?.name ?? 'Stock User'}</strong><small className="text-[8px] text-slate-600">{user?.role ?? 'User'}</small></span><ChevronRight size={14} className="ml-auto text-slate-600" /></>}
          </button>
        </div>
      </aside>
    </>
  )
}
