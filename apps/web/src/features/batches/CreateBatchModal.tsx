import { useEffect, useRef, useState } from 'react'
import { Boxes, Plus, Trash2 } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { BatchCreateInput } from '@stock-ledgerable/contracts'
import { Modal } from '../../components/ui/Modal'
import { apiClient } from '../../lib/api-client'
import { products } from '../../lib/mock-data'
import { useRooms } from '../../hooks/use-rooms'
import { showSuccess } from '../../lib/alerts'

interface CreateBatchModalProps { open: boolean; onClose: () => void }
interface BatchLine { itemId: string; quantity: number }

export function CreateBatchModal({ open, onClose }: CreateBatchModalProps) {
  const queryClient = useQueryClient()
  const roomsQuery = useRooms()
  const rooms = roomsQuery.data?.rooms ?? []
  const [lines, setLines] = useState<BatchLine[]>([
    { itemId: products[0]!.id, quantity: 5 },
    { itemId: products[2]!.id, quantity: 5 },
  ])
  const [newItemId, setNewItemId] = useState<string>()
  const highlightTimer = useRef<number | undefined>(undefined)
  const mutation = useMutation({
    mutationFn: (input: BatchCreateInput) => apiClient('/api/v1/batches', { method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify(input) }),
    onSuccess: (_result, input) => {
      void queryClient.invalidateQueries({ queryKey: ['batches'] })
      setLines([{ itemId: products[0]!.id, quantity: 5 }])
      onClose()
      void showSuccess('Batch created', `${input.batchCode} was added with ${input.items.length} item type${input.items.length === 1 ? '' : 's'}.`)
    },
  })

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    mutation.mutate({
      reference: String(data.get('reference')),
      batchCode: String(data.get('batchCode')),
      roomId: String(data.get('roomId')),
      expiresAt: String(data.get('expiresAt')) || undefined,
      items: lines,
    })
  }

  const addLine = () => {
    const available = products.find(product => !lines.some(line => line.itemId === product.id))
    if (!available) return
    setLines(current => [...current, { itemId: available.id, quantity: 1 }])
    setNewItemId(available.id)
    if (highlightTimer.current) window.clearTimeout(highlightTimer.current)
    highlightTimer.current = window.setTimeout(() => setNewItemId(undefined), 1600)
  }

  useEffect(() => () => {
    if (highlightTimer.current) window.clearTimeout(highlightTimer.current)
  }, [])

  return (
    <Modal open={open} onClose={onClose} title="Create batch" description="Create one batch container and place multiple catalog items inside it." width="max-w-4xl">
      <form onSubmit={submit}>
        <div className="grid gap-4 border-b p-6 sm:grid-cols-2 lg:grid-cols-4">
          <label><span className="field-label">Batch ID</span><input name="batchCode" className="field font-mono" defaultValue={`BATCH-${String(Date.now()).slice(-4)}`} required /></label>
          <label><span className="field-label">Reference</span><input name="reference" className="field font-mono" defaultValue={`RCV-${String(Date.now()).slice(-5)}`} required /></label>
          <label><span className="field-label">Room</span><select name="roomId" className="field">{rooms.map(room => <option value={room.id} key={room.id}>{room.name}</option>)}</select></label>
          <label><span className="field-label">Expiration date</span><input name="expiresAt" type="date" className="field" /></label>
        </div>
        <div className="p-6">
          <div className="mb-4 flex items-center justify-between"><div><h3 className="flex items-center gap-2 text-sm font-bold"><Boxes size={17} className="text-brand" /> Items inside this batch</h3><p className="mt-1 text-[9px] text-slate-500">Add each item once and set the starting quantity.</p></div><button type="button" className="btn-secondary" onClick={addLine} disabled={lines.length >= products.length}><Plus size={14} /> Add item</button></div>
          <div className="overflow-hidden rounded-xl border">
            <div className="grid grid-cols-[1fr_120px_40px] bg-slate-50 px-4 py-2.5 text-[8px] font-bold uppercase tracking-wider text-slate-400"><span>Catalog item</span><span>Quantity</span><span /></div>
            {lines.map((line, index) => <div className={`grid grid-cols-[1fr_120px_40px] items-center gap-3 border-t p-3 ${line.itemId === newItemId ? 'batch-item-new' : ''}`} key={index}>
              <select className="field" value={line.itemId} onChange={event => setLines(current => current.map((item, i) => i === index ? { ...item, itemId: event.target.value } : item))}>{products.filter(product => product.id === line.itemId || !lines.some(item => item.itemId === product.id)).map(product => <option value={product.id} key={product.id}>{product.sku} — {product.name} · {product.variant}</option>)}</select>
              <input className="field" type="number" min="1" value={line.quantity} onChange={event => setLines(current => current.map((item, i) => i === index ? { ...item, quantity: Number(event.target.value) } : item))} />
              <button type="button" className="icon-button" disabled={lines.length === 1} onClick={() => setLines(current => current.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
            </div>)}
          </div>
          <div className="mt-4 flex justify-end gap-6 rounded-lg bg-brand-soft px-4 py-3 text-[9px]"><span>Item types <b>{lines.length}</b></span><span>Total units <b>{lines.reduce((sum, line) => sum + line.quantity, 0)}</b></span></div>
        </div>
        <footer className="flex justify-end gap-2 border-t bg-slate-50 px-6 py-4"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Creating batch…' : `Create batch with ${lines.length} items`}</button></footer>
      </form>
    </Modal>
  )
}
