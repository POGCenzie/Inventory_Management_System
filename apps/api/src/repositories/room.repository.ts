import type { ManagedRoom, RoomCreateInput, RoomUpdateInput } from '@stock-ledgerable/contracts'
import { AppError } from '../lib/errors.js'

const rooms: ManagedRoom[] = [
  { id: '8929a8dc-4800-4d88-b88a-f205905d4e41', code: 'ROOM-01', name: 'Room 1', description: 'General inventory', itemCount: 1284, isActive: true },
  { id: '6224b70d-f64a-4d83-b83e-b2a1a5fb30d6', code: 'ROOM-02', name: 'Room 2', description: 'Consumables', itemCount: 842, isActive: true },
  { id: 'd2778996-e416-4a0f-95d4-faa76a062ae6', code: 'ROOM-03', name: 'Room 3', description: 'Controlled items', itemCount: 318, isActive: true },
  { id: 'e0197e1a-8320-4a4f-917a-424c4196c922', code: 'ROOM-04', name: 'Room 4', description: 'Overflow storage', itemCount: 560, isActive: true },
]

export const roomRepository = {
  list: () => rooms.map(room => ({ ...room })),
  get: (id: string) => rooms.find(room => room.id === id),
  create(input: RoomCreateInput) {
    if (rooms.some(item => item.code.toLowerCase() === input.code.toLowerCase())) {
      throw new AppError(409, 'room_code_exists', 'Another room already uses that code')
    }
    if (rooms.some(item => item.name.toLowerCase() === input.name.toLowerCase())) {
      throw new AppError(409, 'room_name_exists', 'Another room already uses that name')
    }
    const room: ManagedRoom = {
      id: crypto.randomUUID(),
      code: input.code.toUpperCase(),
      name: input.name,
      description: input.description,
      itemCount: 0,
      isActive: true,
    }
    rooms.push(room)
    return { ...room }
  },
  update(id: string, input: RoomUpdateInput) {
    const room = rooms.find(item => item.id === id)
    if (!room) throw new AppError(404, 'room_not_found', 'Room was not found')
    if (rooms.some(item => item.id !== id && item.name.toLowerCase() === input.name.toLowerCase())) {
      throw new AppError(409, 'room_name_exists', 'Another room already uses that name')
    }
    room.name = input.name
    if (input.description !== undefined) room.description = input.description
    return { ...room }
  },
}
