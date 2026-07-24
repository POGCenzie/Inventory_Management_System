import type { BatchCreateInput, BatchItem } from '@stock-ledgerable/contracts'
import { AppError } from '../lib/errors.js'
import { inventoryRepository } from '../repositories/inventory.repository.js'
import { roomRepository } from '../repositories/room.repository.js'
import { publishInventoryEvent } from './event-bus.js'

const catalog = new Map([
  ['2b8ab450-5ae0-4a31-9dd6-60351e58bc54', { sku: 'AP-1001-BLK-M', name: 'Aero Performance Tee' }],
  ['d515aa5a-79c1-45a1-b649-925761629bf8', { sku: 'AP-1001-NVY-L', name: 'Aero Performance Tee' }],
  ['7dfa4618-19ad-44f9-812d-c480e0e1acfc', { sku: 'FD-2408-ORG', name: 'Citrus Energy Blend' }],
  ['e407a1cc-6d8b-4321-aa8b-4c481afcf2d4', { sku: 'EL-8820-USB', name: 'Arc USB-C Hub' }],
  ['fa5c5a2f-b3cc-4378-a9c3-8068bd92d7e6', { sku: 'PK-4100-12', name: 'Eco Shipping Carton' }],
  ['27adf6b5-02d5-4b7f-9507-dd3a7bf23613', { sku: 'CL-2040-5L', name: 'Surface Cleaner Pro' }],
  ['51e49f1d-1af6-4cc6-b211-3dab45a92a4e', { sku: 'HW-7188-M8', name: 'Hex Bolt Assembly' }],
  ['8b22388e-1bce-4d32-87fc-f9eaa795fa88', { sku: 'MD-9202-S', name: 'Nitrile Exam Gloves' }],
  ['bccffba7-237c-405e-960a-f414687eea21', { sku: 'AP-1001-WHT-S', name: 'Aero Performance Tee' }],
  ['fbf950bb-5f14-4931-9c91-d858623d052c', { sku: 'FD-3290-VAN', name: 'Daily Protein Mix' }],
])

export async function createBatch(tenantId: string, actorName: string, actorRole: 'Admin' | 'User', input: BatchCreateInput) {
  if (inventoryRepository.listBatches().some(batch => batch.batchCode.toLowerCase() === input.batchCode.toLowerCase())) {
    throw new AppError(409, 'batch_code_exists', 'That batch ID already exists')
  }
  const room = roomRepository.get(input.roomId)
  if (!room) throw new AppError(404, 'room_not_found', 'The selected room does not exist')
  const batchId = crypto.randomUUID()
  const items: BatchItem[] = input.items.map(line => {
    const item = catalog.get(line.itemId)
    if (!item) throw new AppError(404, 'item_not_found', `Catalog item ${line.itemId} was not found`)
    return { id: crypto.randomUUID(), itemId: line.itemId, sku: item.sku, name: item.name, initialQuantity: line.quantity, remainingQuantity: line.quantity }
  })
  inventoryRepository.addBatch({
    id: batchId,
    roomId: input.roomId,
    batchCode: input.batchCode,
    room: room.name,
    items,
    receivedAt: new Date().toISOString().slice(0, 10),
    ...(input.expiresAt ? { expiresAt: input.expiresAt } : {}),
    status: 'Active',
    version: 0,
  })
  for (const item of items) {
    inventoryRepository.addMovement({
      id: crypto.randomUUID(), occurredAt: new Date().toISOString(), itemId: item.itemId,
      itemName: item.name, sku: item.sku, batchCode: input.batchCode, action: 'RECEIVE',
      quantity: item.initialQuantity, toRoom: room.name, user: actorName,
      reference: input.reference, notes: 'Initial item placement in batch',
    })
  }
  inventoryRepository.addActivity({
    id: crypto.randomUUID(),
    occurredAt: new Date().toISOString(),
    user: actorName,
    role: actorRole,
    action: 'Created multi-item batch',
    module: 'Batches',
    details: `${input.batchCode} created with ${items.length} item types and ${items.reduce((sum, item) => sum + item.initialQuantity, 0)} total units`,
  })
  publishInventoryEvent(tenantId, { type: 'batch.received', payload: { batchId, batchCode: input.batchCode } })
  return {
    id: batchId,
    state: 'ACTIVE',
    batchCode: input.batchCode,
    itemTypeCount: items.length,
    totalQuantity: items.reduce((sum, item) => sum + item.initialQuantity, 0),
    postedAt: new Date().toISOString(),
  }
}
