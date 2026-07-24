import { useMemo, useState } from 'react'
import { ArrowLeftRight, Boxes, DoorOpen, Edit3, Plus, Search } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ManagedRoom, RoomCreateInput, RoomUpdateInput } from '@stock-ledgerable/contracts'
import { PageHeader } from '../../components/ui/PageHeader'
import { Drawer } from '../../components/ui/Drawer'
import { Modal } from '../../components/ui/Modal'
import { products } from '../../lib/mock-data'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useUiStore } from '../../store/ui-store'
import { useRooms } from '../../hooks/use-rooms'
import { apiClient } from '../../lib/api-client'
import { showSuccess } from '../../lib/alerts'

export function RoomsPage() {
  const queryClient = useQueryClient()
  const roomsQuery = useRooms()
  const rooms = roomsQuery.data?.rooms ?? []
  const [query, setQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedRoomId, setSelectedRoomId] = useState<string>()
  const [editingRoom, setEditingRoom] = useState<ManagedRoom>()
  const selectedRoom = rooms.find(room => room.id === selectedRoomId)
  const visibleRooms = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return rooms.filter(room => !needle || `${room.code} ${room.name} ${room.description}`.toLowerCase().includes(needle))
  }, [query, rooms])
  const suggestedCode = useMemo(() => {
    let number = 1
    while (rooms.some(room => room.code.toUpperCase() === `ROOM-${String(number).padStart(2, '0')}`)) number += 1
    return `ROOM-${String(number).padStart(2, '0')}`
  }, [rooms])
  const openStockAction = useUiStore(state => state.openStockAction)
  const rename = useMutation({
    mutationFn: ({ id, input }: { id: string; input: RoomUpdateInput }) => apiClient(`/api/v1/rooms/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setEditingRoom(undefined)
      void showSuccess('Room updated', `${variables.input.name} was saved successfully.`)
    },
  })
  const create = useMutation({
    mutationFn: (input: RoomCreateInput) => apiClient<{ room: ManagedRoom }>('/api/v1/rooms', {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify(input),
    }),
    onSuccess: result => {
      void queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setCreateOpen(false)
      setSelectedRoomId(result.room.id)
      void showSuccess('Room added', `${result.room.name} is ready to hold inventory.`)
    },
  })
  const submitRename = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingRoom) return
    const data = new FormData(event.currentTarget)
    rename.mutate({ id: editingRoom.id, input: { name: String(data.get('name')), description: String(data.get('description')) } })
  }
  const submitCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    create.mutate({
      code: String(data.get('code')),
      name: String(data.get('name')),
      description: String(data.get('description')),
    })
  }
  return (
    <>
      <PageHeader
        eyebrow="BUILDING INVENTORY"
        title="Rooms"
        description="Stock is assigned to rooms inside the building. Open a room to inspect its items, or move a batch directly between rooms."
        actions={<button className="btn-primary" onClick={() => openStockAction('ROOM_MOVE')}><ArrowLeftRight size={16} /> Move stock</button>}
      />
      <section className="panel mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <label className="relative w-full max-w-sm"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input className="field pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search room code, name or description…" /></label>
        <span className="text-[9px] text-slate-400 sm:ml-auto">Main Building · {rooms.length} active rooms</span>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {visibleRooms.map(room => (
          <article role="button" tabIndex={0} className="panel group min-h-56 cursor-pointer p-5 text-left transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-panel" onClick={() => setSelectedRoomId(room.id)} onKeyDown={event => event.key === 'Enter' && setSelectedRoomId(room.id)} key={room.id}>
            <div className="flex items-start justify-between"><span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand"><DoorOpen size={21} /></span><span className="flex items-center gap-2"><button type="button" className="icon-button size-8 opacity-0 group-hover:opacity-100" onClick={event => { event.stopPropagation(); setEditingRoom(room) }} title="Rename room"><Edit3 size={14} /></button><code className="font-mono text-[9px] text-slate-300">{room.code}</code></span></div>
            <h2 className="mt-6 text-lg font-bold">{room.name}</h2><p className="mt-1 text-[10px] text-slate-400">{room.description}</p>
            <div className="mt-6 border-t pt-4"><div className="flex items-end justify-between"><span><strong className="text-xl">{room.itemCount.toLocaleString()}</strong><small className="ml-1 text-[8px] text-slate-400">items</small></span><span className="text-[9px] font-bold text-brand opacity-0 transition group-hover:opacity-100">View room →</span></div></div>
          </article>
        ))}
      </div>
      {!visibleRooms.length && <div className="panel grid min-h-36 place-items-center text-[10px] text-slate-400">No rooms match your search.</div>}
      <button type="button" onClick={() => setCreateOpen(true)} className="mt-4 flex h-20 w-full items-center justify-center gap-2 rounded-xl border border-dashed bg-white/40 text-[10px] font-bold text-slate-400 hover:border-brand hover:text-brand"><Plus size={16} /> Add another room</button>

      <Drawer open={Boolean(selectedRoom)} onClose={() => setSelectedRoomId(undefined)} title={selectedRoom?.name ?? 'Room contents'}>
        {selectedRoom && <>
          <div className="rounded-xl bg-brand-dark p-4 text-white"><DoorOpen size={19} className="text-brand-bright" /><small className="mt-5 block text-[8px] uppercase tracking-wider text-slate-500">MAIN BUILDING</small><strong className="mt-1 block text-xl">{selectedRoom.name}</strong><span className="mt-2 block text-[10px] text-slate-400">{selectedRoom.description} · {selectedRoom.itemCount.toLocaleString()} items</span></div>
          <div className="mt-5 flex items-center justify-between"><h3 className="text-xs font-bold">Items in room</h3><div className="flex gap-3"><button className="flex items-center gap-1 text-[9px] font-bold text-slate-500" onClick={() => { setSelectedRoomId(undefined); setEditingRoom(selectedRoom) }}><Edit3 size={13} /> Rename</button><button className="flex items-center gap-1 text-[9px] font-bold text-brand" onClick={() => { setSelectedRoomId(undefined); openStockAction('ROOM_MOVE') }}><ArrowLeftRight size={13} /> Move batch</button></div></div>
          <div className="mt-3 divide-y rounded-xl border">{products.slice(0, 5).map((product, index) => <div className="p-3" key={product.id}><div className="flex justify-between"><div><strong className="text-[10px]">{product.name}</strong><code className="mt-1 block font-mono text-[8px] text-slate-400">{product.sku}</code></div><StatusBadge>{product.status}</StatusBadge></div><div className="mt-3 flex items-center justify-between text-[9px] text-slate-400"><span className="flex items-center gap-1"><Boxes size={12} /> BATCH-{String(index + 1).padStart(4, '0')}</span><strong className="text-ink">{Math.max(0, 12 - index * 2)} remaining</strong></div></div>)}</div>
        </>}
      </Drawer>
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add another room" description="Create a new stock-holding room inside the building." width="max-w-md">
        <form className="p-6" onSubmit={submitCreate}>
          <div className="space-y-4">
            <label><span className="field-label">Room code</span><input key={suggestedCode} name="code" className="field font-mono uppercase" defaultValue={suggestedCode} maxLength={40} autoFocus required /><small className="mt-1.5 block text-[8px] text-slate-400">Permanent identifier used by the database and audit trail.</small></label>
            <label><span className="field-label">Room name</span><input name="name" className="field" placeholder="For example: Returns Room" maxLength={120} required /></label>
            <label><span className="field-label">Description</span><textarea name="description" className="min-h-24 w-full rounded-lg border p-3 text-xs outline-none focus:border-brand" placeholder="What inventory is stored here?" maxLength={300} /></label>
          </div>
          <footer className="mt-6 flex justify-end gap-2 border-t pt-5"><button type="button" className="btn-secondary" onClick={() => setCreateOpen(false)}>Cancel</button><button className="btn-primary" disabled={create.isPending}>{create.isPending ? 'Creating…' : 'Create room'}</button></footer>
        </form>
      </Modal>
      <Modal open={Boolean(editingRoom)} onClose={() => setEditingRoom(undefined)} title="Rename room" description="The new name will appear in room selectors and future movement logs." width="max-w-md">
        {editingRoom && <form className="p-6" onSubmit={submitRename}>
          <div className="space-y-4"><label><span className="field-label">Room code</span><input className="field font-mono" value={editingRoom.code} disabled /></label><label><span className="field-label">Room name</span><input name="name" className="field" defaultValue={editingRoom.name} autoFocus required /></label><label><span className="field-label">Description</span><textarea name="description" className="min-h-24 w-full rounded-lg border p-3 text-xs outline-none focus:border-brand" defaultValue={editingRoom.description} /></label></div>
          <footer className="mt-6 flex justify-end gap-2 border-t pt-5"><button type="button" className="btn-secondary" onClick={() => setEditingRoom(undefined)}>Cancel</button><button className="btn-primary" disabled={rename.isPending}>Save room name</button></footer>
        </form>}
      </Modal>
    </>
  )
}
