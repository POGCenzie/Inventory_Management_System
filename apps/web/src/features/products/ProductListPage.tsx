import { useMemo, useState } from 'react'
import { Download, Filter, MoreHorizontal, Plus, Search, SlidersHorizontal } from 'lucide-react'
import type { Product } from '@stock-ledgerable/contracts'
import { products } from '../../lib/mock-data'
import { useDebounce } from '../../hooks/use-debounce'
import { DataTable, type Column } from '../../components/data/DataTable'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProductFormModal } from './ProductFormModal'
import { useUiStore } from '../../store/ui-store'
import { useAuthStore } from '../../store/auth-store'
import { exportInventoryWorkbook } from '../../lib/export-workbook'
import { Modal } from '../../components/ui/Modal'

const columns: Column<Product>[] = [
  { key: 'sku', label: 'Item / SKU', sortable: true, render: product => <div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] font-extrabold text-slate-500">{product.name.split(' ').slice(0, 2).map(word => word[0]).join('')}</span><div><strong className="block text-[11px]">{product.name}</strong><code className="mt-1 block font-mono text-[9px] text-slate-400">{product.sku}</code></div></div> },
  { key: 'variant', label: 'Variant', sortable: true, render: product => <span className="text-slate-600">{product.variant}</span> },
  { key: 'category', label: 'Category', sortable: true, render: product => <span className="text-slate-500">{product.category}</span> },
  { key: 'onHand', label: 'On hand', sortable: true, align: 'right', render: product => <><strong>{product.onHand.toLocaleString()}</strong><small className="ml-1 text-[8px] text-slate-400">{product.baseUom}</small></> },
  { key: 'available', label: 'Available', sortable: true, align: 'right', render: product => <strong className={product.available === 0 ? 'text-rose-600' : ''}>{product.available.toLocaleString()}</strong> },
  { key: 'locations', label: 'Rooms', align: 'right', render: product => <span className="text-slate-500">{product.locations}</span> },
  { key: 'status', label: 'Status', render: product => <StatusBadge>{product.status}</StatusBadge> },
  { key: 'actions', label: '', align: 'right', render: () => <button className="icon-button size-8"><MoreHorizontal size={16} /></button> },
]

export function ProductListPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [stockFilter, setStockFilter] = useState('All stock statuses')
  const [minimumRooms, setMinimumRooms] = useState(0)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [visibleColumns, setVisibleColumns] = useState(new Set(columns.map(column => column.key)))
  const [detailProduct, setDetailProduct] = useState<Product>()
  const [sortKey, setSortKey] = useState('sku')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [selected, setSelected] = useState(new Set<string>())
  const [page, setPage] = useState(1)
  const pageSize = 7
  const debouncedQuery = useDebounce(query)
  const { productModalOpen, setProductModalOpen } = useUiStore()
  const user = useAuthStore(state => state.user)

  const result = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase()
    const filtered = products.filter(product =>
      (!needle || `${product.name} ${product.sku} ${product.variant}`.toLowerCase().includes(needle))
      && (category === 'All categories' || product.category === category),
    ).filter(product =>
      (stockFilter === 'All stock statuses' || product.status === stockFilter)
      && product.locations >= minimumRooms,
    )
    const sorted = [...filtered].sort((a, b) => {
      const left = a[sortKey as keyof Product]
      const right = b[sortKey as keyof Product]
      const comparison = String(left).localeCompare(String(right), undefined, { numeric: true })
      return sortDirection === 'asc' ? comparison : -comparison
    })
    return { rows: sorted.slice((page - 1) * pageSize, page * pageSize), total: sorted.length }
  }, [debouncedQuery, category, stockFilter, minimumRooms, sortKey, sortDirection, page])

  const sort = (key: string) => {
    if (sortKey === key) setSortDirection(current => current === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDirection('asc') }
  }

  return (
    <>
      <PageHeader eyebrow="ITEM MANAGEMENT" title="Items & catalog" description="Manage products and view their total stock across rooms and batches." actions={<><button className="btn-secondary" onClick={exportInventoryWorkbook}><Download size={15} /> Export Excel</button>{user?.role === 'Admin' && <button className="btn-primary" onClick={() => setProductModalOpen(true)}><Plus size={16} /> New item</button>}</>} />
      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
          <label className="relative min-w-0 flex-1 lg:max-w-sm"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input className="field pl-9" placeholder="Search by product, SKU or variant…" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} /></label>
          <select className="field w-full lg:w-44" value={category} onChange={event => { setCategory(event.target.value); setPage(1) }}><option>All categories</option>{[...new Set(products.map(product => product.category))].map(item => <option key={item}>{item}</option>)}</select>
          <button className={`btn-secondary ${filtersOpen || stockFilter !== 'All stock statuses' || minimumRooms > 0 ? '!border-brand !text-brand' : ''}`} onClick={() => { setFiltersOpen(value => !value); setColumnsOpen(false) }}><Filter size={15} /> Filters{stockFilter !== 'All stock statuses' || minimumRooms > 0 ? ' · active' : ''}</button>
          <button className={`icon-button ml-auto border ${columnsOpen ? '!border-brand !text-brand' : ''}`} onClick={() => { setColumnsOpen(value => !value); setFiltersOpen(false) }} title="Choose columns"><SlidersHorizontal size={16} /></button>
        </div>
        {filtersOpen && <div className="grid gap-3 border-t bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><label><span className="field-label">Stock status</span><select className="field" value={stockFilter} onChange={event => { setStockFilter(event.target.value); setPage(1) }}><option>All stock statuses</option><option>Healthy</option><option>Low stock</option><option>Out of stock</option></select></label><label><span className="field-label">Minimum rooms</span><select className="field" value={minimumRooms} onChange={event => { setMinimumRooms(Number(event.target.value)); setPage(1) }}><option value="0">Any room count</option><option value="2">2 or more rooms</option><option value="4">4 or more rooms</option><option value="6">6 or more rooms</option></select></label><button className="btn-secondary" onClick={() => { setCategory('All categories'); setStockFilter('All stock statuses'); setMinimumRooms(0); setQuery(''); setPage(1) }}>Reset filters</button></div>}
        {columnsOpen && <div className="flex flex-wrap gap-2 border-t bg-slate-50 p-4">{columns.filter(column => column.key !== 'actions').map(column => <label className="flex items-center gap-2 rounded-md border bg-white px-3 py-2 text-[9px] font-bold" key={column.key}><input type="checkbox" checked={visibleColumns.has(column.key)} onChange={() => setVisibleColumns(current => { const next = new Set(current); next.has(column.key) ? next.delete(column.key) : next.add(column.key); return next })} className="accent-brand" />{column.label}</label>)}</div>}
        {selected.size > 0 && <div className="flex items-center gap-3 border-t bg-emerald-50 px-4 py-2.5 text-[10px]"><strong className="text-brand">{selected.size} selected</strong><button className="font-bold text-slate-600">Edit thresholds</button><button className="font-bold text-slate-600">Assign category</button><button className="ml-auto text-slate-400" onClick={() => setSelected(new Set())}>Clear</button></div>}
        <DataTable rows={result.rows} columns={columns.filter(column => visibleColumns.has(column.key) || column.key === 'actions')} selected={selected} onSelectedChange={setSelected} sortKey={sortKey} sortDirection={sortDirection} onSort={sort} page={page} pageSize={pageSize} total={result.total} onPageChange={setPage} onRowDoubleClick={setDetailProduct} />
      </section>
      <ProductFormModal open={productModalOpen} onClose={() => setProductModalOpen(false)} />
      <Modal open={Boolean(detailProduct)} onClose={() => setDetailProduct(undefined)} title={detailProduct?.name ?? 'Item details'} description="Complete catalog and inventory details." width="max-w-2xl">
        {detailProduct && <div className="p-6"><div className="mb-5 flex items-center gap-4 rounded-xl bg-brand-dark p-4 text-white"><span className="grid size-12 place-items-center rounded-xl bg-white/10 text-sm font-bold text-brand-bright">{detailProduct.name.split(' ').slice(0, 2).map(word => word[0]).join('')}</span><div><strong className="block text-sm">{detailProduct.name}</strong><code className="mt-1 block font-mono text-[9px] text-slate-400">{detailProduct.sku}</code></div><span className="ml-auto"><StatusBadge>{detailProduct.status}</StatusBadge></span></div><div className="grid gap-3 sm:grid-cols-2"><Detail label="Variant" value={detailProduct.variant} /><Detail label="Category" value={detailProduct.category} /><Detail label="Base unit" value={detailProduct.baseUom} /><Detail label="Rooms" value={String(detailProduct.locations)} /><Detail label="On hand" value={detailProduct.onHand.toLocaleString()} /><Detail label="Available" value={detailProduct.available.toLocaleString()} /><Detail label="Reserved" value={(detailProduct.onHand - detailProduct.available).toLocaleString()} /><Detail label="Inventory value" value={`$${detailProduct.value.toLocaleString()}`} /></div><p className="mt-5 text-[9px] text-slate-400">Double-click an item row to open this detail popup.</p></div>}
      </Modal>
    </>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border bg-slate-50 p-3"><small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small><strong className="mt-1 block text-[10px]">{value}</strong></div>
}
