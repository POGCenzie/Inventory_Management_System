import { useMemo, useState } from 'react'
import { AlertTriangle, CalendarClock, Download, PackageCheck, Plus, Search, ShieldAlert } from 'lucide-react'
import type { Batch } from '@stock-ledgerable/contracts'
import { DataTable, type Column } from '../../components/data/DataTable'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { PageHeader } from '../../components/ui/PageHeader'
import { MetricCard } from '../../components/ui/MetricCard'
import { CreateBatchModal } from './CreateBatchModal'
import { useDebounce } from '../../hooks/use-debounce'
import { exportInventoryWorkbook } from '../../lib/export-workbook'
import { Modal } from '../../components/ui/Modal'
import { useBatches } from '../../hooks/use-batches'

const columns: Column<Batch>[] = [
  { key: 'batchCode', label: 'Batch ID', sortable: true, render: row => <div><code className="font-mono text-[10px] font-medium">{row.batchCode}</code><small className="mt-1 block text-[9px] text-slate-400">Received {row.receivedAt}</small></div> },
  { key: 'items', label: 'Items inside', sortable: true, render: row => <div><strong className="block text-[11px]">{row.items.length} item types</strong><span className="mt-1 block max-w-72 truncate text-[9px] text-slate-400">{row.items.map(item => item.name).join(' · ')}</span></div> },
  { key: 'room', label: 'Room', sortable: true, render: row => <span className="text-slate-500">{row.room}</span> },
  { key: 'initialQuantity', label: 'Initial units', sortable: true, align: 'right', render: row => <strong>{row.items.reduce((sum, item) => sum + item.initialQuantity, 0).toLocaleString()}</strong> },
  { key: 'remainingQuantity', label: 'Remaining', sortable: true, align: 'right', render: row => { const initial = row.items.reduce((sum, item) => sum + item.initialQuantity, 0); const remaining = row.items.reduce((sum, item) => sum + item.remainingQuantity, 0); return <div><strong className={remaining === 0 ? 'text-rose-600' : ''}>{remaining.toLocaleString()}</strong><div className="ml-auto mt-1 h-1 w-16 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-brand" style={{ width: `${initial ? remaining / initial * 100 : 0}%` }} /></div></div> } },
  { key: 'expiresAt', label: 'Expires', sortable: true, render: row => <span>{row.expiresAt ?? '—'}</span> },
  { key: 'status', label: 'Status', render: row => <StatusBadge>{row.status}</StatusBadge> },
]

export function BatchManagerPage() {
  const [modal, setModal] = useState(false)
  const batchesQuery = useBatches()
  const batches = batchesQuery.data?.batches ?? []
  const [detailBatch, setDetailBatch] = useState<Batch>()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [selected, setSelected] = useState(new Set<string>())
  const [sortKey, setSortKey] = useState('expiresAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const debounced = useDebounce(query)
  const rows = useMemo(() => {
    const filtered = batches.filter(batch =>
      (!debounced || `${batch.batchCode} ${batch.items.map(item => `${item.name} ${item.sku}`).join(' ')}`.toLowerCase().includes(debounced.toLowerCase()))
      && (filter === 'All statuses' || batch.status === filter),
    )
    return [...filtered].sort((left, right) => {
      const value = (batch: Batch) => {
        if (sortKey === 'initialQuantity') return batch.items.reduce((sum, item) => sum + item.initialQuantity, 0)
        if (sortKey === 'remainingQuantity') return batch.items.reduce((sum, item) => sum + item.remainingQuantity, 0)
        if (sortKey === 'items') return batch.items.map(item => item.name).join(' ')
        return batch[sortKey as keyof Batch] ?? ''
      }
      const comparison = String(value(left)).localeCompare(String(value(right)), undefined, { numeric: true })
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [batches, debounced, filter, sortDirection, sortKey])
  const sort = (key: string) => {
    if (sortKey === key) setSortDirection(value => value === 'asc' ? 'desc' : 'asc')
    else {
      setSortKey(key)
      setSortDirection('asc')
    }
  }

  return (
    <>
      <PageHeader eyebrow="BATCH CONTROL" title="Batch containers" description="Create a batch and place multiple catalog items inside it, each with its own starting and remaining quantity." actions={<><button className="btn-secondary" onClick={exportInventoryWorkbook}><Download size={15} /> Export Excel</button><button className="btn-primary" onClick={() => setModal(true)}><Plus size={16} /> New batch</button></>} />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Active batches" value="4" change="9 item types" detail="Across 4 building rooms" icon={PackageCheck} />
        <MetricCard label="At-risk batches" value="1" change="2 item types" detail="Review the contained items" icon={CalendarClock} tone="amber" />
        <MetricCard label="Depleted batches" value="1" change="0 remain" detail="Preserved for movement history" icon={AlertTriangle} tone="amber" />
        <MetricCard label="Movement linked" value="100%" change="Audited" detail="Every quantity change has a log" icon={ShieldAlert} tone="violet" />
      </div>
      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:flex-row">
          <label className="relative flex-1 sm:max-w-sm"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input className="field pl-9" placeholder="Search batch, SKU or product…" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <select className="field sm:w-44" value={filter} onChange={event => setFilter(event.target.value)}><option>All statuses</option><option>Active</option><option>At risk</option><option>Depleted</option></select>
        </div>
        <DataTable rows={rows} columns={columns} selected={selected} onSelectedChange={setSelected} sortKey={sortKey} sortDirection={sortDirection} onSort={sort} page={1} pageSize={10} total={rows.length} onPageChange={() => undefined} onRowDoubleClick={setDetailBatch} />
      </section>
      <CreateBatchModal open={modal} onClose={() => setModal(false)} />
      <Modal open={Boolean(detailBatch)} onClose={() => setDetailBatch(undefined)} title={detailBatch?.batchCode ?? 'Batch details'} description="Items and quantities stored inside this batch." width="max-w-2xl">
        {detailBatch && <div className="p-6"><div className="mb-4 grid grid-cols-3 gap-3"><BatchSummary label="Room" value={detailBatch.room} /><BatchSummary label="Item types" value={String(detailBatch.items.length)} /><BatchSummary label="Total remaining" value={String(detailBatch.items.reduce((sum, item) => sum + item.remainingQuantity, 0))} /></div><div className="overflow-hidden rounded-xl border"><div className="grid grid-cols-[1fr_100px_100px] bg-slate-50 px-4 py-2.5 text-[8px] font-bold uppercase tracking-wider text-slate-400"><span>Item</span><span className="text-right">Initial</span><span className="text-right">Remaining</span></div>{detailBatch.items.map(item => <div className="grid grid-cols-[1fr_100px_100px] items-center border-t px-4 py-3" key={item.id}><div><strong className="block text-[10px]">{item.name}</strong><code className="mt-1 block font-mono text-[8px] text-slate-400">{item.sku}</code></div><strong className="text-right text-[10px]">{item.initialQuantity}</strong><strong className="text-right text-[10px] text-brand">{item.remainingQuantity}</strong></div>)}</div><p className="mt-4 text-[9px] text-slate-400">Double-click any batch row to open this detail view.</p></div>}
      </Modal>
    </>
  )
}

function BatchSummary({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border bg-slate-50 p-3"><small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small><strong className="mt-1 block text-sm">{value}</strong></div>
}
