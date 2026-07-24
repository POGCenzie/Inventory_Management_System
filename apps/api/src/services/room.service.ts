import type { AuthUser, RoomCreateInput, RoomUpdateInput } from '@stock-ledgerable/contracts'
import { inventoryRepository } from '../repositories/inventory.repository.js'
import { roomRepository } from '../repositories/room.repository.js'

export function createRoom(actor: AuthUser, input: RoomCreateInput) {
  const room = roomRepository.create(input)
  inventoryRepository.addActivity({
    id: crypto.randomUUID(),
    occurredAt: new Date().toISOString(),
    user: actor.name,
    role: actor.role,
    action: 'Created room',
    module: 'Rooms',
    details: `${room.code} · ${room.name}`,
  })
  return room
}

export function updateRoom(actor: AuthUser, id: string, input: RoomUpdateInput) {
  const room = roomRepository.update(id, input)
  inventoryRepository.addActivity({
    id: crypto.randomUUID(),
    occurredAt: new Date().toISOString(),
    user: actor.name,
    role: actor.role,
    action: 'Renamed room',
    module: 'Rooms',
    details: `${room.code} · ${room.name}`,
  })
  return room
}
