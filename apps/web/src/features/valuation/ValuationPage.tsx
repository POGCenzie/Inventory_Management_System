import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Banknote, ChartNoAxesCombined, CircleDollarSign, Download, Scale } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { MetricCard } from '../../components/ui/MetricCard'
import { Modal } from '../../components/ui/Modal'
import { exportInventoryWorkbook } from '../../lib/export-workbook'

const categories = [
  ['Apparel', 712400, 25, '#137b4d'],
  ['Food & beverage', 568200, 20, '#5f55c6'],
  ['Hardware', 482800, 17, '#3688b8'],
  ['Electronics', 426000, 15, '#d58745'],
  ['Medical', 340800, 12, '#58a779'],
  ['Other', 312400, 11, '#9aa49d'],
]

interface ValuationEvent {
  name: string
  reference: string
  amount: string
  positive: boolean
  method: string
  occurredAt: string
  details: string
}

const valuationEvents: ValuationEvent[] = [
  { name: 'Receipt valuation', reference: 'RCV-2026-1884', amount: '+$28,420.00', positive: true, method: 'Weighted average', occurredAt: 'Jul 23, 2026 · 09:44', details: 'Value added for newly received batch items.' },
  { name: 'Inventory correction variance', reference: 'COR-2026-8421', amount: '−$12,480.00', positive: false, method: 'FIFO layers', occurredAt: 'Jul 23, 2026 · 09:42', details: 'Cost variance recorded after an approved physical count correction.' },
  { name: 'Landed cost allocation', reference: 'LC-2026-0184', amount: '+$4,860.00', positive: true, method: 'Freight allocation', occurredAt: 'Jul 22, 2026 · 16:18', details: 'Freight distributed across received batch items.' },
  { name: 'Count shrinkage', reference: 'COR-2026-0098', amount: '−$842.00', positive: false, method: 'Approved correction', occurredAt: 'Jul 22, 2026 · 14:07', details: 'Physical count shortage posted through Stock Actions.' },
]

export function ValuationPage() {
  const [detailEvent, setDetailEvent] = useState<ValuationEvent>()

  return (
    <>
      <PageHeader eyebrow="FINANCE & COSTING" title="Stock valuation" description="A live financial view of inventory assets, cost flow and item movement." actions={<><select className="field w-40"><option>Jul 2026</option><option>Jun 2026</option></select><button className="btn-secondary" onClick={exportInventoryWorkbook}><Download size={15} /> Export Excel</button></>} />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Inventory asset" value="$2.84M" change="+4.8%" detail="Closing value · Jul 23" icon={CircleDollarSign} />
        <MetricCard label="Cost variance · MTD" value="$684.2k" change="+2.4%" detail="Receipts and corrections" icon={ChartNoAxesCombined} tone="blue" />
        <MetricCard label="Landed costs" value="$84.6k" change="12.4%" detail="Of receipts this month" icon={Banknote} tone="violet" />
        <MetricCard label="Shrinkage" value="$8.42k" change="0.30%" detail="Below 0.5% threshold" icon={Scale} tone="amber" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <section className="panel p-5">
          <div className="flex items-start justify-between"><div><span className="eyebrow">VALUE TREND</span><h2 className="mt-1 text-base font-bold">Inventory asset · 12 months</h2></div><span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700"><ArrowUpRight size={13} /> 8.4% YoY</span></div>
          <div className="relative mt-6 h-64 overflow-hidden rounded-xl bg-slate-50 p-4">
            <div className="absolute inset-x-4 bottom-7 top-4 flex flex-col justify-between">{['$3.0M', '$2.5M', '$2.0M', '$1.5M'].map(label => <div className="flex items-center gap-2 text-[7px] text-slate-400" key={label}><span className="w-8">{label}</span><i className="h-px flex-1 bg-slate-200" /></div>)}</div>
            <svg className="absolute inset-x-12 bottom-8 h-[190px] w-[calc(100%-4rem)]" preserveAspectRatio="none" viewBox="0 0 800 190">
              <defs><linearGradient id="valuationArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#42b57e" stopOpacity=".28" /><stop offset="100%" stopColor="#42b57e" stopOpacity="0" /></linearGradient></defs>
              <path d="M0 145 C80 135 100 120 160 126 S260 98 320 106 S430 75 480 86 S580 54 640 66 S730 31 800 39 L800 190 L0 190Z" fill="url(#valuationArea)" />
              <path d="M0 145 C80 135 100 120 160 126 S260 98 320 106 S430 75 480 86 S580 54 640 66 S730 31 800 39" fill="none" stroke="#137b4d" strokeWidth="3" />
            </svg>
            <div className="absolute inset-x-12 bottom-3 flex justify-between text-[7px] text-slate-400">{['Aug', 'Oct', 'Dec', 'Feb', 'Apr', 'Jun', 'Jul'].map(label => <span key={label}>{label}</span>)}</div>
          </div>
        </section>
        <section className="panel p-5">
          <span className="eyebrow">ASSET MIX</span><h2 className="mt-1 text-base font-bold">Value by category</h2>
          <div className="mt-5 space-y-4">{categories.map(([name, amount, percentage, color]) => <div key={String(name)}><div className="mb-1.5 flex items-center"><i className="mr-2 size-2 rounded-full" style={{ backgroundColor: String(color) }} /><span className="text-[9px] font-bold">{name}</span><span className="ml-auto text-[9px] font-bold">${Number(amount).toLocaleString()}</span><small className="ml-2 w-7 text-right text-[8px] text-slate-400">{percentage}%</small></div><div className="h-1.5 overflow-hidden rounded bg-slate-100"><div className="h-full rounded" style={{ width: `${percentage}%`, backgroundColor: String(color) }} /></div></div>)}</div>
        </section>
      </div>
      <section className="panel mt-4 overflow-hidden">
        <header className="flex items-center justify-between border-b px-5 py-4"><div><span className="eyebrow">COST MOVEMENTS</span><h2 className="mt-1 text-base font-bold">Recent valuation events</h2></div><span className="text-[9px] text-slate-400">Double-click a row for details</span></header>
        {valuationEvents.map(event => <div onDoubleClick={() => setDetailEvent(event)} className="grid cursor-pointer grid-cols-[35px_1fr_100px] items-center border-b px-5 py-3.5 hover:bg-emerald-50/30 last:border-0" key={event.reference}><span className={`grid size-8 place-items-center rounded-lg ${event.positive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{event.positive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}</span><div><strong className="block text-[10px]">{event.name}</strong><code className="mt-1 block font-mono text-[8px] text-slate-400">{event.reference} · {event.method}</code></div><strong className={`text-right text-[10px] ${event.positive ? 'text-emerald-700' : 'text-rose-700'}`}>{event.amount}</strong></div>)}
      </section>
      <Modal open={Boolean(detailEvent)} onClose={() => setDetailEvent(undefined)} title={detailEvent?.name ?? 'Valuation event'} description="Complete cost event details." width="max-w-lg">
        {detailEvent && <div className="grid gap-3 p-6 sm:grid-cols-2"><ValuationDetail label="Reference" value={detailEvent.reference} /><ValuationDetail label="Amount" value={detailEvent.amount} /><ValuationDetail label="Method" value={detailEvent.method} /><ValuationDetail label="Date & time" value={detailEvent.occurredAt} /><div className="sm:col-span-2"><ValuationDetail label="Details" value={detailEvent.details} /></div></div>}
      </Modal>
    </>
  )
}

function ValuationDetail({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border bg-slate-50 p-3"><small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small><strong className="mt-1 block text-[10px] leading-4">{value}</strong></div>
}
