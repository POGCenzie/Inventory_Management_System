import { useState } from 'react'
import type { StockMovement } from '@stock-ledgerable/contracts'
import { ArrowLeftRight, ArrowRight, Boxes, CircleDollarSign, Clock3, PackageCheck, ShieldAlert, TrendingUp, Warehouse } from 'lucide-react'
import { MetricCard } from '../../components/ui/MetricCard'
import { Modal } from '../../components/ui/Modal'
import { movements } from '../../lib/mock-data'
import { useUiStore } from '../../store/ui-store'
import { useAuthStore } from '../../store/auth-store'

export function DashboardPage() {
  const [detailMovement, setDetailMovement] = useState<StockMovement>()
  const setPage = useUiStore(state => state.setPage)
  const openStockAction = useUiStore(state => state.openStockAction)
  const user = useAuthStore(state => state.user)

  return (
    <>
      <section className="relative mb-4 overflow-hidden rounded-2xl bg-brand-dark p-6 text-white sm:p-8">
        <div className="absolute inset-0 opacity-[.12]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.13) 1px, transparent 1px)', backgroundSize: '44px 44px', maskImage: 'linear-gradient(90deg, transparent 35%, black)' }} />
        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div><div className="mb-3 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[.14em] text-emerald-300"><i className="size-1.5 rounded-full bg-brand-bright shadow-[0_0_8px_#5bedaa]" /> Live operating picture</div><h1 className="max-w-xl text-3xl font-bold tracking-[-.05em] sm:text-[42px]">Good morning, {user?.name.split(' ')[0]}.<br /><span className="font-medium text-brand-bright">Inventory is in control.</span></h1><p className="mt-4 max-w-xl text-[11px] leading-6 text-slate-400">3 exceptions need review across 4 active rooms. All movement logs are current.</p></div>
          <div className="flex gap-7 border-white/10 lg:border-l lg:pl-8"><div><small className="text-[8px] uppercase tracking-wider text-slate-500">Accuracy</small><strong className="mt-1 block text-lg">99.84%</strong></div><div><small className="text-[8px] uppercase tracking-wider text-slate-500">Sync lag</small><strong className="mt-1 block text-lg">&lt; 1s</strong></div><div><small className="text-[8px] uppercase tracking-wider text-slate-500">Rooms</small><strong className="mt-1 block text-lg">4 / 4</strong></div></div>
        </div>
      </section>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Inventory asset" value="$2.84M" change="+4.8%" detail="Across all item categories" icon={CircleDollarSign} />
        <MetricCard label="On-hand units" value="128.4k" change="+2.1%" detail="3,842 active SKUs" icon={Boxes} tone="blue" />
        <MetricCard label="Room moves · today" value="18" change="84 items" detail="All movements logged" icon={ArrowLeftRight} tone="violet" />
        <MetricCard label="At-risk stock" value="$42.8k" change="3 batches" detail="Needs review or action" icon={Clock3} tone="amber" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_.75fr]">
        <section className="panel overflow-hidden">
          <header className="flex items-center justify-between border-b px-5 py-4"><div><span className="eyebrow">ITEM LEDGER</span><h2 className="mt-1 text-base font-bold">Recent movements</h2></div><button className="flex items-center gap-1 text-[10px] font-bold text-brand" onClick={() => setPage('logs')}>View all <ArrowRight size={13} /></button></header>
          <div>{movements.slice(0, 4).map(movement => <div onDoubleClick={() => setDetailMovement(movement)} className="grid cursor-pointer grid-cols-[1fr_90px] items-center gap-4 border-b px-5 py-4 hover:bg-emerald-50/30 last:border-0 sm:grid-cols-[125px_1fr_100px_100px]" key={movement.id}><code className="hidden font-mono text-[9px] sm:block">{movement.reference}</code><div><strong className="block text-[10px]">{movement.itemName}</strong><small className="mt-1 block text-[8px] text-slate-400">{movement.batchCode} · {movement.fromRoom ?? 'Outside'} → {movement.toRoom ?? 'Outside'}</small></div><span className="w-fit rounded bg-slate-100 px-2 py-1 text-[8px] font-bold">{movement.action.replace('_', ' ')}</span><strong className="text-right text-[10px]">{movement.quantity} items</strong></div>)}</div>
        </section>
        <section className="panel p-5">
          <span className="eyebrow">REQUIRES ATTENTION</span><h2 className="mt-1 text-base font-bold">Exceptions</h2>
          <div className="mt-4 space-y-2">
            <Exception icon={ShieldAlert} tone="rose" title="1 item out of stock" copy="Click to add received stock" action={() => openStockAction('RECEIVE')} />
            <Exception icon={TrendingUp} tone="amber" title="1 at-risk batch" copy="Click to correct or review quantity" action={() => openStockAction('CORRECTION')} />
            <Exception icon={PackageCheck} tone="blue" title="Batch received" copy="10 items added to Room 4" action={() => openStockAction('RECEIVE')} />
          </div>
          <div className="mt-5 rounded-xl bg-slate-50 p-4"><div className="flex items-center gap-2 text-[10px] font-bold"><Warehouse size={15} className="text-brand" /> Room inventory health</div><div className="mt-4 grid grid-cols-4 gap-3 text-center"><SmallHealth label="ROOM 1" value="98%" /><SmallHealth label="ROOM 2" value="96%" /><SmallHealth label="ROOM 3" value="99%" /><SmallHealth label="ROOM 4" value="97%" /></div></div>
        </section>
      </div>

      <Modal open={Boolean(detailMovement)} onClose={() => setDetailMovement(undefined)} title="Movement details" description="Complete record for the selected movement." width="max-w-lg">
        {detailMovement && <div className="grid gap-3 p-6 sm:grid-cols-2"><MovementDetail label="Reference" value={detailMovement.reference} /><MovementDetail label="Date & time" value={new Date(detailMovement.occurredAt).toLocaleString()} /><MovementDetail label="User" value={detailMovement.user} /><MovementDetail label="Action" value={detailMovement.action.replace('_', ' ')} /><MovementDetail label="Item" value={`${detailMovement.sku} — ${detailMovement.itemName}`} /><MovementDetail label="Batch" value={detailMovement.batchCode} /><MovementDetail label="Quantity" value={String(detailMovement.quantity)} /><MovementDetail label="Room" value={`${detailMovement.fromRoom ?? 'Outside'} → ${detailMovement.toRoom ?? 'Outside'}`} /><div className="sm:col-span-2"><MovementDetail label="Notes" value={detailMovement.notes} /></div></div>}
      </Modal>
    </>
  )
}

function MovementDetail({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border bg-slate-50 p-3"><small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small><strong className="mt-1 block text-[10px] leading-4">{value}</strong></div>
}

function Exception({ icon: Icon, tone, title, copy, action }: { icon: typeof ShieldAlert; tone: string; title: string; copy: string; action: () => void }) {
  const style = tone === 'rose' ? 'bg-rose-50 text-rose-600' : tone === 'amber' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
  return <button onClick={action} className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition hover:bg-slate-50"><span className={`grid size-8 place-items-center rounded-lg ${style}`}><Icon size={15} /></span><span><strong className="block text-[10px]">{title}</strong><small className="mt-1 block text-[8px] text-slate-400">{copy}</small></span><ArrowRight size={14} className="ml-auto text-slate-300" /></button>
}

function SmallHealth({ label, value }: { label: string; value: string }) {
  return <div><strong className="text-sm">{value}</strong><small className="mt-1 block text-[8px] text-slate-400">{label}</small></div>
}
