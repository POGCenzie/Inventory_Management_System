import type { StockActionInput, StockMovement } from '@stock-ledgerable/contracts'
import { AppError } from '../lib/errors.js'
import { KeyedMutex } from '../lib/keyed-mutex.js'
import { inventoryRepository } from '../repositories/inventory.repository.js'
import { roomRepository } from '../repositories/room.repository.js'
import { publishInventoryEvent } from './event-bus.js'

const batchLocks = new KeyedMutex()

export async function recordStockAction(tenantId: string, actorName: string, actorRole: 'Admin' | 'User', input: StockActionInput) {
  if (input.action === 'CORRECTION' && actorRole !== 'Admin') throw new AppError(403, 'admin_required', 'Only an administrator can correct stock')
  if (!input.batchId) throw new AppError(422, 'batch_required', 'A batch is required for this stock action')

  return batchLocks.runExclusive(`${tenantId}:${input.batchId}`, async () => {
    const batch = inventoryRepository.getBatch(input.batchId!)
    if (!batch) throw new AppError(404, 'batch_not_found', 'The selected batch does not exist')
    const currentRoom = roomRepository.get(batch.roomId)
    if (!currentRoom) throw new AppError(409, 'room_not_found', 'The batch room no longer exists')
    const selectedItem = batch.items.find(item => item.itemId === input.itemId)
    if (!selectedItem) throw new AppError(409, 'batch_item_mismatch', 'The selected item is not inside this batch')
    if (input.action === 'ROOM_MOVE' && input.fromRoomId !== batch.roomId) {
      throw new AppError(409, 'room_changed', `The batch is currently in ${currentRoom.name}; refresh and try again`)
    }

    const destinationRoomId = input.action === 'ROOM_MOVE' ? input.toRoomId! : batch.roomId
    const destination = roomRepository.get(destinationRoomId)
    if (!destination || !destination.isActive) throw new AppError(404, 'room_not_found', 'The destination room does not exist or is inactive')
    const destinationRoom = destination.name
    const updatedItems = batch.items.map(item => {
      if (input.action === 'ROOM_MOVE' || item.id !== selectedItem.id) return { ...item }
      if (input.action === 'RECEIVE') return { ...item, initialQuantity: item.initialQuantity + input.quantity, remainingQuantity: item.remainingQuantity + input.quantity }
      return { ...item, remainingQuantity: input.quantity }
    })
    const allDepleted = updatedItems.every(item => item.remainingQuantity === 0)
    inventoryRepository.saveBatch({
      ...batch,
      roomId: destinationRoomId,
      room: destinationRoom,
      items: updatedItems,
      status: allDepleted ? 'Depleted' : batch.status === 'Depleted' ? 'Active' : batch.status,
      version: batch.version + 1,
    })

    const affectedItems = input.action === 'ROOM_MOVE' ? batch.items.filter(item => item.remainingQuantity > 0) : [selectedItem]
    const movementIds: string[] = []
    for (const item of affectedItems) {
      const movementId = crypto.randomUUID()
      movementIds.push(movementId)
      const movement: StockMovement = {
        id: movementId,
        occurredAt: new Date().toISOString(),
        itemId: item.itemId,
        itemName: item.name,
        sku: item.sku,
        batchCode: batch.batchCode,
        action: input.action,
        quantity: input.action === 'ROOM_MOVE' ? item.remainingQuantity : input.quantity,
        ...(input.action !== 'RECEIVE' ? { fromRoom: currentRoom.name } : {}),
        ...(['RECEIVE', 'ROOM_MOVE'].includes(input.action) ? { toRoom: destinationRoom } : {}),
        user: actorName,
        reference: input.reference,
        notes: input.reason,
      }
      inventoryRepository.addMovement(movement)
      publishInventoryEvent(tenantId, { type: 'movement.created', payload: { movementId, action: input.action } })
    }
    inventoryRepository.addActivity({
      id: crypto.randomUUID(),
      occurredAt: new Date().toISOString(),
      user: actorName,
      role: actorRole,
      action: input.action === 'ROOM_MOVE' ? 'Moved batch room' : input.action === 'RECEIVE' ? 'Added batch item stock' : 'Corrected batch item stock',
      module: 'Stock',
      details: `${batch.batchCode} · ${input.reference} · ${affectedItems.length} item movement(s)`,
    })

    const updatedSelectedItem = updatedItems.find(item => item.id === selectedItem.id)!
    const remainingQuantity = input.action === 'ROOM_MOVE'
      ? updatedItems.reduce((sum, item) => sum + item.remainingQuantity, 0)
      : updatedSelectedItem.remainingQuantity
    publishInventoryEvent(tenantId, { type: 'inventory.updated', payload: { itemId: input.itemId, onHand: remainingQuantity, available: remainingQuantity } })
    return { movementId: movementIds[0], movementCount: movementIds.length, batchId: batch.id, batchCode: batch.batchCode, remainingQuantity, room: destinationRoom, occurredAt: new Date().toISOString() }
  })
}
