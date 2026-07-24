import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

export interface Column<T> {
  key: string
  label: string
  sortable?: boolean
  align?: 'left' | 'right'
  render: (row: T) => ReactNode
}

interface DataTableProps<T extends { id: string }> {
  rows: T[]
  columns: Column<T>[]
  selected: Set<string>
  onSelectedChange: (selected: Set<string>) => void
  sortKey: string
  sortDirection: 'asc' | 'desc'
  onSort: (key: string) => void
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  emptyMessage?: string
  onRowDoubleClick?: (row: T) => void
}

export function DataTable<T extends { id: string }>({
  rows, columns, selected, onSelectedChange, sortKey, sortDirection,
  onSort, page, pageSize, total, onPageChange, emptyMessage = 'No records found.', onRowDoubleClick,
}: DataTableProps<T>) {
  const allSelected = rows.length > 0 && rows.every(row => selected.has(row.id))
  const pages = Math.max(1, Math.ceil(total / pageSize))

  const toggleAll = () => {
    const next = new Set(selected)
    if (allSelected) rows.forEach(row => next.delete(row.id))
    else rows.forEach(row => next.add(row.id))
    onSelectedChange(next)
  }

  const toggle = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onSelectedChange(next)
  }

  return (
    <div className="overflow-hidden">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr className="border-y bg-slate-50/70">
              <th className="w-12 px-4 py-3 text-left">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="accent-brand" aria-label="Select visible rows" />
              </th>
              {columns.map(column => (
                <th key={column.key} className={`px-3 py-3 text-[9px] font-extrabold uppercase tracking-[.1em] text-slate-400 ${column.align === 'right' ? 'text-right' : 'text-left'}`}>
                  <button disabled={!column.sortable} onClick={() => column.sortable && onSort(column.key)} className={`inline-flex items-center gap-1 ${column.sortable ? 'cursor-pointer hover:text-slate-700' : ''}`}>
                    {column.label}
                    {column.sortable && (sortKey === column.key
                      ? sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      : <ArrowUpDown size={12} className="opacity-50" />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} onDoubleClick={() => onRowDoubleClick?.(row)} className={`group border-b last:border-0 hover:bg-emerald-50/30 ${onRowDoubleClick ? 'cursor-pointer' : ''} ${selected.has(row.id) ? 'bg-emerald-50/50' : ''}`}>
                <td className="px-4 py-3.5"><input type="checkbox" checked={selected.has(row.id)} onChange={() => toggle(row.id)} className="accent-brand" aria-label={`Select ${row.id}`} /></td>
                {columns.map(column => <td key={column.key} className={`px-3 py-3.5 text-[11px] ${column.align === 'right' ? 'text-right' : 'text-left'}`}>{column.render(row)}</td>)}
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={columns.length + 1} className="h-40 text-center text-xs text-slate-400">{emptyMessage}</td></tr>}
          </tbody>
        </table>
      </div>
      <footer className="flex items-center justify-between border-t bg-white px-4 py-3">
        <span className="text-[10px] text-slate-500">Showing {total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, total)} of {total}</span>
        <div className="flex items-center gap-2">
          <span className="mr-2 text-[10px] text-slate-400">Page {page} of {pages}</span>
          <button className="icon-button size-8 border" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={15} /></button>
          <button className="icon-button size-8 border" disabled={page >= pages} onClick={() => onPageChange(page + 1)}><ChevronRight size={15} /></button>
        </div>
      </footer>
    </div>
  )
}
