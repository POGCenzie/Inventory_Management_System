import { ArrowRight, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { navGroups } from './nav-config'
import { useUiStore } from '../../store/ui-store'
import { useAuthStore } from '../../store/auth-store'
import { usePresence } from '../../hooks/use-presence'

export function CommandPalette() {
  const { commandOpen, setCommandOpen, setPage } = useUiStore()
  const user = useAuthStore(state => state.user)
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const needle = query.toLowerCase().trim()
    return navGroups.flatMap(group => group.items).filter(item => (!item.adminOnly || user?.role === 'Admin') && (!needle || item.label.toLowerCase().includes(needle)))
  }, [query, user?.role])
  const mounted = usePresence(commandOpen)
  if (!mounted) return null
  return (
    <div className="motion-backdrop fixed inset-0 z-[100] flex items-start justify-center bg-[#06100b]/70 p-4 pt-[11vh] backdrop-blur-sm" data-state={commandOpen ? 'open' : 'closed'} onMouseDown={() => setCommandOpen(false)}>
      <section className="motion-command w-full max-w-xl overflow-hidden rounded-xl border border-white/10 bg-brand-dark text-white shadow-2xl" data-state={commandOpen ? 'open' : 'closed'} onMouseDown={event => event.stopPropagation()}>
        <div className="flex h-14 items-center gap-3 border-b border-white/10 px-4"><Search size={18} className="text-slate-500" /><input autoFocus value={query} onChange={event => setQuery(event.target.value)} className="flex-1 bg-transparent text-xs outline-none placeholder:text-slate-600" placeholder="Search pages and actions…" /><kbd className="rounded border border-white/10 bg-white/5 px-2 py-1 font-mono text-[8px] text-slate-500">ESC</kbd></div>
        <div className="p-3"><small className="mb-2 block px-2 text-[7px] font-bold uppercase tracking-wider text-slate-600">Navigate</small>{results.map(item => { const Icon = item.icon; return <button onClick={() => { setPage(item.id); setCommandOpen(false); setQuery('') }} className="flex h-11 w-full items-center gap-3 rounded-lg px-2 text-[10px] text-slate-400 hover:bg-white/5 hover:text-white" key={item.id}><span className="grid size-7 place-items-center rounded-md bg-white/5 text-brand-bright"><Icon size={15} /></span>{item.label}<ArrowRight size={14} className="ml-auto" /></button> })}{!results.length && <div className="p-10 text-center text-[10px] text-slate-500">No matching destination.</div>}</div>
      </section>
    </div>
  )
}
