import type { Batch, StockMovement, SystemActivity } from '@stock-ledgerable/contracts'

export interface StoredBatch extends Batch {
  roomId: string
  version: number
}

const storedBatches: StoredBatch[] = [
  { id: 'b1', roomId: '8929a8dc-4800-4d88-b88a-f205905d4e41', batchCode: 'BATCH-0001', room: 'Room 1', items: [
    { id: 'bi1', itemId: '7dfa4618-19ad-44f9-812d-c480e0e1acfc', sku: 'FD-2408-ORG', name: 'Citrus Energy Blend', initialQuantity: 5, remainingQuantity: 3 },
    { id: 'bi2', itemId: 'fa5c5a2f-b3cc-4378-a9c3-8068bd92d7e6', sku: 'PK-4100-12', name: 'Eco Shipping Carton', initialQuantity: 5, remainingQuantity: 5 },
  ], receivedAt: '2026-07-02', expiresAt: '2026-08-04', status: 'At risk', version: 2 },
  { id: 'b2', roomId: '6224b70d-f64a-4d83-b83e-b2a1a5fb30d6', batchCode: 'BATCH-0002', room: 'Room 2', items: [
    { id: 'bi3', itemId: 'fbf950bb-5f14-4931-9c91-d858623d052c', sku: 'FD-3290-VAN', name: 'Daily Protein Mix', initialQuantity: 12, remainingQuantity: 12 },
    { id: 'bi4', itemId: '2b8ab450-5ae0-4a31-9dd6-60351e58bc54', sku: 'AP-1001-BLK-M', name: 'Aero Performance Tee', initialQuantity: 8, remainingQuantity: 8 },
  ], receivedAt: '2026-07-12', expiresAt: '2026-11-19', status: 'Active', version: 0 },
]

const movements: StockMovement[] = []
const activities: SystemActivity[] = []

export const inventoryRepository = {
  addBatch: (batch: StoredBatch) => storedBatches.push(batch),
  getBatch: (id: string) => storedBatches.find(batch => batch.id === id),
  saveBatch: (batch: StoredBatch) => {
    const index = storedBatches.findIndex(item => item.id === batch.id)
    if (index >= 0) storedBatches[index] = batch
    else storedBatches.push(batch)
  },
  addMovement: (movement: StockMovement) => movements.unshift(movement),
  addActivity: (activity: SystemActivity) => activities.unshift(activity),
  listBatches: () => storedBatches.map(batch => ({ ...batch, items: batch.items.map(item => ({ ...item })) })),
  listMovements: () => [...movements],
  listActivities: () => [...activities],
}
