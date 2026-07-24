import { useEffect, useMemo, useState } from 'react'
import { ArrowLeftRight, Check, MinusCircle, PackagePlus, Save } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { StockActionInput } from '@stock-ledgerable/contracts'
import { PageHeader } from '../../components/ui/PageHeader'
import { apiClient } from '../../lib/api-client'
import { batches as fallbackBatches, products } from '../../lib/mock-data'
import { useUiStore, type StockActionMode } from '../../store/ui-store'
import { useAuthStore } from '../../store/auth-store'
import { useRooms } from '../../hooks/use-rooms'
import { useBatches } from '../../hooks/use-batches'

const modes: Array<{ id: StockActionMode; label: string; description: string; icon: typeof PackagePlus; adminOnly?: boolean }> = [
  { id: 'RECEIVE', label: 'Add stock', description: 'Add quantity to an item inside a batch', icon: PackagePlus },
  { id: 'ROOM_MOVE', label: 'Move batch room', description: 'Move the complete batch to another room', icon: ArrowLeftRight },
  { id: 'CORRECTION', label: 'Stock correction', description: 'Correct one batch item count', icon: MinusCircle, adminOnly: true },
]

export function StockActionsPage() {
  const queryClient = useQueryClient()
  const { stockActionMode, openStockAction } = useUiStore()
  const user = useAuthStore(state => state.user)
  const roomsQuery = useRooms()
  const rooms = roomsQuery.data?.rooms ?? []
  const batchesQuery = useBatches()
  const batches = batchesQuery.data?.batches ?? []
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [batchId, setBatchId] = useState('b1')
  const [batchItemId, setBatchItemId] = useState('bi1')
  const [liveRemaining, setLiveRemaining] = useState<number>()
  const [liveRoom, setLiveRoom] = useState<string>()
  const selectedBatch = useMemo(() => batches.find(batch => batch.id === batchId) ?? batches[0] ?? fallbackBatches[0]!, [batches, batchId])
  const selectedBatchItem = selectedBatch.items.find(item => item.id === batchItemId) ?? selectedBatch.items[0]!
  const selectedProduct = products.find(product => product.id === selectedBatchItem.itemId) ?? products[0]!
  const batchRemaining = selectedBatch.items.reduce((sum, item) => sum + item.remainingQuantity, 0)

  useEffect(() => {
    if (stockActionMode === 'CORRECTION' && user?.role !== 'Admin') openStockAction('RECEIVE')
  }, [stockActionMode, user?.role, openStockAction])

  const mutation = useMutation({
    mutationFn: (input: StockActionInput) => apiClient<{ movementId: string; remainingQuantity: number; room: string }>('/api/v1/stock/action', {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify(input),
    }),
    onSuccess: result => {
      setError('')
      setSuccess(`Movement recorded. ${stockActionMode === 'ROOM_MOVE' ? 'Batch total' : 'Item remaining quantity'} is ${result.remainingQuantity}.`)
      setLiveRemaining(result.remainingQuantity)
      setLiveRoom(result.room)
      void queryClient.invalidateQueries({ queryKey: ['batches'] })
    },
    onError: (reason: Error) => { setSuccess(''); setError(reason.message) },
  })

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    mutation.mutate({
      action: stockActionMode,
      reference: String(data.get('reference')),
      itemId: selectedProduct.id,
      batchId,
      fromRoomId: stockActionMode === 'RECEIVE' ? undefined : String(data.get('fromRoomId')),
      toRoomId: stockActionMode === 'ROOM_MOVE' ? String(data.get('toRoomId')) : undefined,
      quantity: stockActionMode === 'ROOM_MOVE' ? Math.max(1, batchRemaining) : Number(data.get('quantity')),
      reason: String(data.get('reason')),
    })
  }

  return (
    <>
      <PageHeader eyebrow="UNIFIED ITEM MOVEMENT" title="Stock actions" description="Every receipt, room move and correction updates the selected batch and creates an accountable movement log." />
      <div className="grid gap-4 xl:grid-cols-[300px_1fr]">
        <section className="panel h-fit p-3">
          {modes.filter(mode => !mode.adminOnly || user?.role === 'Admin').map(mode => {
            const Icon = mode.icon
            return <button onClick={() => { openStockAction(mode.id); setSuccess(''); setError('') }} className={`mb-1 flex w-full items-center gap-3 rounded-lg p-3 text-left last:mb-0 ${stockActionMode === mode.id ? 'bg-brand-dark text-white' : 'hover:bg-slate-50'}`} key={mode.id}><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${stockActionMode === mode.id ? 'bg-white/10 text-brand-bright' : 'bg-brand-soft text-brand'}`}><Icon size={17} /></span><span><strong className="block text-[10px]">{mode.label}</strong><small className={`mt-1 block text-[8px] ${stockActionMode === mode.id ? 'text-slate-500' : 'text-slate-400'}`}>{mode.description}</small></span></button>
          })}
        </section>
        <form className="panel overflow-hidden" onSubmit={submit}>
          <header className="border-b px-6 py-5"><span className="eyebrow">{stockActionMode.replace('_', ' ')}</span><h2 className="mt-1 text-lg font-bold">{modes.find(mode => mode.id === stockActionMode)?.label}</h2></header>
          <div className="p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className="field-label">Batch</span><select className="field font-mono" value={batchId} onChange={event => { const next = batches.find(batch => batch.id === event.target.value)!; setBatchId(next.id); setBatchItemId(next.items[0]!.id); setLiveRemaining(undefined); setLiveRoom(undefined); setSuccess('') }}>{batches.filter(batch => batch.status !== 'Depleted' || stockActionMode === 'RECEIVE').map(batch => <option value={batch.id} key={batch.id}>{batch.batchCode} — {batch.items.length} item types · {batch.items.reduce((sum, item) => sum + item.remainingQuantity, 0)} units · {batch.room}</option>)}</select></label>
              {stockActionMode !== 'ROOM_MOVE' && <label className="sm:col-span-2"><span className="field-label">Item inside batch</span><select className="field" value={batchItemId} onChange={event => { setBatchItemId(event.target.value); setLiveRemaining(undefined) }}>{selectedBatch.items.map(item => <option value={item.id} key={item.id}>{item.sku} — {item.name} · {item.remainingQuantity}/{item.initialQuantity} remaining</option>)}</select></label>}
              <div className="sm:col-span-2 grid gap-3 rounded-xl border bg-slate-50 p-4 sm:grid-cols-4">
                <Summary label={stockActionMode === 'ROOM_MOVE' ? 'Contained items' : 'Selected item'} value={stockActionMode === 'ROOM_MOVE' ? `${selectedBatch.items.length} types` : selectedBatchItem.name} />
                <Summary label={stockActionMode === 'ROOM_MOVE' ? 'Total units' : 'SKU'} value={stockActionMode === 'ROOM_MOVE' ? String(batchRemaining) : selectedBatchItem.sku} mono={stockActionMode !== 'ROOM_MOVE'} />
                <Summary label="Current room" value={liveRoom ?? selectedBatch.room} />
                <Summary label="Remaining" value={`${liveRemaining ?? (stockActionMode === 'ROOM_MOVE' ? batchRemaining : selectedBatchItem.remainingQuantity)} items`} />
              </div>
              <label><span className="field-label">Reference</span><input name="reference" className="field font-mono" defaultValue={`${stockActionMode.slice(0, 4)}-${Date.now().toString().slice(-5)}`} required /></label>
              {stockActionMode !== 'ROOM_MOVE' && <label><span className="field-label">{stockActionMode === 'CORRECTION' ? 'Verified remaining quantity' : 'Quantity to add'}</span><input name="quantity" className="field" type="number" min={stockActionMode === 'CORRECTION' ? 0 : 1} defaultValue="1" required /></label>}
              {stockActionMode === 'ROOM_MOVE' && <label><span className="field-label">From room</span><select key={`${batchId}-from`} name="fromRoomId" className="field" defaultValue={rooms.find(room => room.name === selectedBatch.room)?.id}>{rooms.map(room => <option value={room.id} key={room.id}>{room.name}</option>)}</select></label>}
              {stockActionMode === 'ROOM_MOVE' && <label><span className="field-label">Move to room</span><select key={`${batchId}-to`} name="toRoomId" className="field">{rooms.filter(room => room.name !== selectedBatch.room).map(room => <option value={room.id} key={room.id}>{room.name} — {room.description}</option>)}</select></label>}
              <label className="sm:col-span-2"><span className="field-label">{stockActionMode === 'CORRECTION' ? 'Correction reason *' : 'Notes / reason *'}</span><textarea name="reason" className="min-h-24 w-full rounded-lg border p-3 text-xs outline-none focus:border-brand" placeholder="Why is this stock movement happening?" required /></label>
            </div>
            {stockActionMode === 'ROOM_MOVE' && <div className="mt-4 flex items-center gap-3 rounded-lg bg-blue-50 p-3 text-[9px] text-blue-800"><ArrowLeftRight size={15} /> All {selectedBatch.items.length} item types in this batch move together. Quantities remain unchanged.</div>}
            {stockActionMode === 'CORRECTION' && <div className="mt-4 rounded-lg bg-amber-50 p-3 text-[9px] text-amber-800">Admin-only action. This does not rewrite history; it creates a new correction movement.</div>}
            {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-[10px] text-rose-700">{error}</p>}
            {success && <p className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-[10px] font-bold text-emerald-700"><Check size={15} /> {success}</p>}
          </div>
          <footer className="flex justify-end border-t bg-slate-50 px-6 py-4"><button className="btn-primary" disabled={mutation.isPending}><Save size={15} /> {mutation.isPending ? 'Recording…' : 'Record movement'}</button></footer>
        </form>
      </div>
    </>
  )
}

function Summary({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return <div><small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small><strong className={`mt-1 block truncate text-[10px] ${mono ? 'font-mono' : ''}`}>{value}</strong></div>
}
