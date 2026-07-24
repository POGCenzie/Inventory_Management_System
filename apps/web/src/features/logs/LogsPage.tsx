import { useMemo, useState } from 'react'
import { Download, FileClock, Search } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { movements, systemActivities } from '../../lib/mock-data'
import { exportInventoryWorkbook } from '../../lib/export-workbook'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Modal } from '../../components/ui/Modal'
import type { StockMovement, SystemActivity } from '@stock-ledgerable/contracts'

export function LogsPage() {
  const [tab, setTab] = useState<'movements' | 'activity'>('movements')
  const [query, setQuery] = useState('')
  const [detail, setDetail] = useState<{ kind: 'movement'; item: StockMovement } | { kind: 'activity'; item: SystemActivity }>()
  const filteredMovements = useMemo(() => movements.filter(item => JSON.stringify(item).toLowerCase().includes(query.toLowerCase())), [query])
  const filteredActivities = useMemo(() => systemActivities.filter(item => JSON.stringify(item).toLowerCase().includes(query.toLowerCase())), [query])
  return (
    <>
      <PageHeader eyebrow="IMMUTABLE HISTORY" title="Movement & activity logs" description="Review who changed stock, what action occurred, the affected batch and room, and the exact date and time." actions={<button className="btn-secondary" onClick={exportInventoryWorkbook}><Download size={15} /> Export Excel</button>} />
      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="flex rounded-lg bg-slate-100 p-1"><button onClick={() => setTab('movements')} className={`rounded-md px-3 py-2 text-[9px] font-bold ${tab === 'movements' ? 'bg-white text-brand shadow-sm' : 'text-slate-500'}`}>Item movements</button><button onClick={() => setTab('activity')} className={`rounded-md px-3 py-2 text-[9px] font-bold ${tab === 'activity' ? 'bg-white text-brand shadow-sm' : 'text-slate-500'}`}>System activity</button></div>
          <label className="relative flex-1 sm:ml-auto sm:max-w-sm"><Search size={14} className="absolute left-3 top-2.5 text-slate-400" /><input className="field pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search user, action, item or reference…" /></label>
        </div>
        <div className="scrollbar-thin overflow-x-auto">
          {tab === 'movements' ? <table className="w-full min-w-[1050px]"><thead><tr className="border-y bg-slate-50 text-left text-[8px] font-bold uppercase tracking-wider text-slate-400"><th className="px-5 py-3">Date & time</th><th>User</th><th>Action</th><th>Item</th><th>Batch</th><th>Quantity</th><th>Room movement</th><th>Reference</th></tr></thead><tbody>{filteredMovements.map(item => <tr onDoubleClick={() => setDetail({ kind: 'movement', item })} className="cursor-pointer border-b last:border-0 hover:bg-emerald-50/30" key={item.id}><td className="px-5 py-4"><strong className="block text-[9px]">{new Date(item.occurredAt).toLocaleDateString()}</strong><small className="mt-1 block text-[8px] text-slate-400">{new Date(item.occurredAt).toLocaleTimeString()}</small></td><td className="text-[9px] font-bold">{item.user}</td><td><MovementBadge action={item.action} /></td><td><strong className="block text-[9px]">{item.itemName}</strong><code className="mt-1 block font-mono text-[8px] text-slate-400">{item.sku}</code></td><td><code className="font-mono text-[9px]">{item.batchCode}</code></td><td className="text-[10px] font-bold">{item.quantity}</td><td className="text-[9px] text-slate-500">{item.fromRoom ?? 'Outside'} → {item.toRoom ?? 'Outside'}</td><td><code className="font-mono text-[9px]">{item.reference}</code></td></tr>)}</tbody></table> : <table className="w-full min-w-[800px]"><thead><tr className="border-y bg-slate-50 text-left text-[8px] font-bold uppercase tracking-wider text-slate-400"><th className="px-5 py-3">Date & time</th><th>User</th><th>Role</th><th>Action</th><th>Module</th><th>Details</th></tr></thead><tbody>{filteredActivities.map(item => <tr onDoubleClick={() => setDetail({ kind: 'activity', item })} className="cursor-pointer border-b last:border-0 hover:bg-emerald-50/30" key={item.id}><td className="px-5 py-4"><strong className="block text-[9px]">{new Date(item.occurredAt).toLocaleDateString()}</strong><small className="mt-1 block text-[8px] text-slate-400">{new Date(item.occurredAt).toLocaleTimeString()}</small></td><td className="text-[9px] font-bold">{item.user}</td><td><StatusBadge>{item.role}</StatusBadge></td><td className="text-[9px]">{item.action}</td><td className="text-[9px] text-slate-500">{item.module}</td><td className="text-[9px] text-slate-500">{item.details}</td></tr>)}</tbody></table>}
        </div>
        <footer className="flex items-center gap-2 border-t px-5 py-3 text-[8px] text-slate-400"><FileClock size={13} /> Logs are append-only and include the server timestamp and authenticated user.</footer>
      </section>
      <Modal open={Boolean(detail)} onClose={() => setDetail(undefined)} title={detail?.kind === 'movement' ? 'Item movement details' : 'System activity details'} description="Complete recorded information for this log entry." width="max-w-lg">
        {detail && <div className="grid gap-3 p-6 sm:grid-cols-2">{detail.kind === 'movement' ? <><LogDetail label="Date & time" value={new Date(detail.item.occurredAt).toLocaleString()} /><LogDetail label="User" value={detail.item.user} /><LogDetail label="Action" value={detail.item.action.replace('_', ' ')} /><LogDetail label="Reference" value={detail.item.reference} /><LogDetail label="Item" value={`${detail.item.sku} — ${detail.item.itemName}`} /><LogDetail label="Batch" value={detail.item.batchCode} /><LogDetail label="Quantity" value={String(detail.item.quantity)} /><LogDetail label="Room" value={`${detail.item.fromRoom ?? 'Outside'} → ${detail.item.toRoom ?? 'Outside'}`} /><div className="sm:col-span-2"><LogDetail label="Notes" value={detail.item.notes} /></div></> : <><LogDetail label="Date & time" value={new Date(detail.item.occurredAt).toLocaleString()} /><LogDetail label="User" value={detail.item.user} /><LogDetail label="Role" value={detail.item.role} /><LogDetail label="Module" value={detail.item.module} /><LogDetail label="Action" value={detail.item.action} /><LogDetail label="Details" value={detail.item.details} /></>}</div>}
      </Modal>
    </>
  )
}

function LogDetail({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border bg-slate-50 p-3"><small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small><strong className="mt-1 block text-[10px] leading-4">{value}</strong></div>
}

function MovementBadge({ action }: { action: string }) {
  const style = action === 'RECEIVE' ? 'bg-emerald-50 text-emerald-700' : action === 'ROOM_MOVE' ? 'bg-blue-50 text-blue-700' : action === 'CORRECTION' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'
  return <span className={`rounded px-2 py-1 text-[8px] font-bold ${style}`}>{action.replace('_', ' ')}</span>
}
