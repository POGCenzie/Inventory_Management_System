import type { AppNotification, Batch, Product, StockMovement, SystemActivity } from '@stock-ledgerable/contracts'

export const products: Product[] = [
  { id: '2b8ab450-5ae0-4a31-9dd6-60351e58bc54', sku: 'AP-1001-BLK-M', name: 'Aero Performance Tee', variant: 'Black · Medium', category: 'Apparel', baseUom: 'EA', onHand: 1248, available: 1084, locations: 5, status: 'Healthy', value: 19344 },
  { id: 'd515aa5a-79c1-45a1-b649-925761629bf8', sku: 'AP-1001-NVY-L', name: 'Aero Performance Tee', variant: 'Navy · Large', category: 'Apparel', baseUom: 'EA', onHand: 318, available: 78, locations: 3, status: 'Low stock', value: 4929 },
  { id: '7dfa4618-19ad-44f9-812d-c480e0e1acfc', sku: 'FD-2408-ORG', name: 'Citrus Energy Blend', variant: 'Orange · 500 g', category: 'Food & beverage', baseUom: 'BOX', onHand: 892, available: 812, locations: 4, status: 'Healthy', value: 26760 },
  { id: 'e407a1cc-6d8b-4321-aa8b-4c481afcf2d4', sku: 'EL-8820-USB', name: 'Arc USB-C Hub', variant: 'Space gray · 8 port', category: 'Electronics', baseUom: 'EA', onHand: 144, available: 96, locations: 2, status: 'Healthy', value: 11520 },
  { id: 'fa5c5a2f-b3cc-4378-a9c3-8068bd92d7e6', sku: 'PK-4100-12', name: 'Eco Shipping Carton', variant: '410 × 300 mm · 12 pack', category: 'Packaging', baseUom: 'CASE', onHand: 32, available: 8, locations: 2, status: 'Low stock', value: 896 },
  { id: '27adf6b5-02d5-4b7f-9507-dd3a7bf23613', sku: 'CL-2040-5L', name: 'Surface Cleaner Pro', variant: 'Unscented · 5 L', category: 'Cleaning', baseUom: 'EA', onHand: 0, available: 0, locations: 1, status: 'Out of stock', value: 0 },
  { id: '51e49f1d-1af6-4cc6-b211-3dab45a92a4e', sku: 'HW-7188-M8', name: 'Hex Bolt Assembly', variant: 'M8 × 40 · Zinc', category: 'Hardware', baseUom: 'BOX', onHand: 6410, available: 6180, locations: 7, status: 'Healthy', value: 22435 },
  { id: '8b22388e-1bce-4d32-87fc-f9eaa795fa88', sku: 'MD-9202-S', name: 'Nitrile Exam Gloves', variant: 'Blue · Small · 100 ct', category: 'Medical', baseUom: 'BOX', onHand: 462, available: 408, locations: 4, status: 'Healthy', value: 6930 },
  { id: 'bccffba7-237c-405e-960a-f414687eea21', sku: 'AP-1001-WHT-S', name: 'Aero Performance Tee', variant: 'White · Small', category: 'Apparel', baseUom: 'EA', onHand: 204, available: 180, locations: 2, status: 'Healthy', value: 3162 },
  { id: 'fbf950bb-5f14-4931-9c91-d858623d052c', sku: 'FD-3290-VAN', name: 'Daily Protein Mix', variant: 'Vanilla · 1 kg', category: 'Food & beverage', baseUom: 'CASE', onHand: 87, available: 41, locations: 2, status: 'Low stock', value: 6090 },
]

export const batches: Batch[] = [
  { id: 'b1', batchCode: 'BATCH-0001', room: 'Room 1', items: [
    { id: 'bi1', itemId: products[2]!.id, sku: products[2]!.sku, name: products[2]!.name, initialQuantity: 5, remainingQuantity: 3 },
    { id: 'bi2', itemId: products[4]!.id, sku: products[4]!.sku, name: products[4]!.name, initialQuantity: 5, remainingQuantity: 5 },
  ], receivedAt: '2026-07-02', expiresAt: '2026-08-04', status: 'At risk' },
  { id: 'b2', batchCode: 'BATCH-0002', room: 'Room 2', items: [
    { id: 'bi3', itemId: products[9]!.id, sku: products[9]!.sku, name: products[9]!.name, initialQuantity: 12, remainingQuantity: 12 },
    { id: 'bi4', itemId: products[0]!.id, sku: products[0]!.sku, name: products[0]!.name, initialQuantity: 8, remainingQuantity: 8 },
    { id: 'bi5', itemId: products[8]!.id, sku: products[8]!.sku, name: products[8]!.name, initialQuantity: 6, remainingQuantity: 6 },
  ], receivedAt: '2026-07-12', expiresAt: '2026-11-19', status: 'Active' },
  { id: 'b3', batchCode: 'BATCH-0003', room: 'Room 3', items: [
    { id: 'bi6', itemId: products[7]!.id, sku: products[7]!.sku, name: products[7]!.name, initialQuantity: 20, remainingQuantity: 18 },
  ], receivedAt: '2026-06-19', expiresAt: '2028-06-18', status: 'Active' },
  { id: 'b4', batchCode: 'BATCH-0004', room: 'Room 1', items: [
    { id: 'bi7', itemId: products[5]!.id, sku: products[5]!.sku, name: products[5]!.name, initialQuantity: 5, remainingQuantity: 0 },
  ], receivedAt: '2025-12-02', status: 'Depleted' },
  { id: 'b5', batchCode: 'BATCH-0005', room: 'Room 4', items: [
    { id: 'bi8', itemId: products[2]!.id, sku: products[2]!.sku, name: products[2]!.name, initialQuantity: 10, remainingQuantity: 10 },
    { id: 'bi9', itemId: products[6]!.id, sku: products[6]!.sku, name: products[6]!.name, initialQuantity: 15, remainingQuantity: 15 },
  ], receivedAt: '2026-07-21', expiresAt: '2027-01-21', status: 'Active' },
]

export const rooms = [
  { id: '8929a8dc-4800-4d88-b88a-f205905d4e41', code: 'ROOM-01', name: 'Room 1', description: 'General inventory', itemCount: 1284, isActive: true },
  { id: '6224b70d-f64a-4d83-b83e-b2a1a5fb30d6', code: 'ROOM-02', name: 'Room 2', description: 'Consumables', itemCount: 842, isActive: true },
  { id: 'd2778996-e416-4a0f-95d4-faa76a062ae6', code: 'ROOM-03', name: 'Room 3', description: 'Controlled items', itemCount: 318, isActive: true },
  { id: 'e0197e1a-8320-4a4f-917a-424c4196c922', code: 'ROOM-04', name: 'Room 4', description: 'Overflow storage', itemCount: 560, isActive: true },
]

export const movements: StockMovement[] = [
  { id: 'mv1', occurredAt: '2026-07-23T09:42:00+08:00', itemId: products[2]!.id, itemName: 'Citrus Energy Blend', sku: 'FD-2408-ORG', batchCode: 'BATCH-0001', action: 'CORRECTION', quantity: 3, fromRoom: 'Room 1', user: 'Alex Ramos', reference: 'COR-10482', notes: 'Physical quantity verified' },
  { id: 'mv2', occurredAt: '2026-07-23T09:18:00+08:00', itemId: products[0]!.id, itemName: 'Aero Performance Tee', sku: 'AP-1001-BLK-M', batchCode: 'BATCH-0008', action: 'ROOM_MOVE', quantity: 8, fromRoom: 'Room 1', toRoom: 'Room 2', user: 'Maria Santos', reference: 'MOVE-0182', notes: 'Moved for display stock' },
  { id: 'mv3', occurredAt: '2026-07-23T08:54:00+08:00', itemId: products[7]!.id, itemName: 'Nitrile Exam Gloves', sku: 'MD-9202-S', batchCode: 'BATCH-0003', action: 'CORRECTION', quantity: 18, fromRoom: 'Room 3', user: 'John Reyes', reference: 'COR-0044', notes: 'Counted quantity confirmed' },
  { id: 'mv4', occurredAt: '2026-07-23T08:21:00+08:00', itemId: products[9]!.id, itemName: 'Daily Protein Mix', sku: 'FD-3290-VAN', batchCode: 'BATCH-0002', action: 'RECEIVE', quantity: 12, toRoom: 'Room 2', user: 'Alex Ramos', reference: 'RCV-0188', notes: 'Initial batch receipt' },
  { id: 'mv5', occurredAt: '2026-07-22T16:05:00+08:00', itemId: products[5]!.id, itemName: 'Surface Cleaner Pro', sku: 'CL-2040-5L', batchCode: 'BATCH-0004', action: 'CORRECTION', quantity: 1, fromRoom: 'Room 1', user: 'Alex Ramos', reference: 'COR-0021', notes: 'Physical count correction' },
]

export const systemActivities: SystemActivity[] = [
  { id: 'a1', occurredAt: '2026-07-23T09:44:00+08:00', user: 'Alex Ramos', role: 'Admin', action: 'Exported workbook', module: 'Reports', details: 'Inventory, batches and movements' },
  { id: 'a2', occurredAt: '2026-07-23T09:42:00+08:00', user: 'Alex Ramos', role: 'Admin', action: 'Corrected batch item', module: 'Stock', details: 'FD-2408-ORG in BATCH-0001 set to 3 items' },
  { id: 'a3', occurredAt: '2026-07-23T09:18:00+08:00', user: 'Maria Santos', role: 'User', action: 'Moved stock', module: 'Rooms', details: '8 items from Room 1 to Room 2' },
  { id: 'a4', occurredAt: '2026-07-23T08:02:00+08:00', user: 'Alex Ramos', role: 'Admin', action: 'Signed in', module: 'Authentication', details: 'Successful admin session' },
]

export const notifications: AppNotification[] = [
  { id: 'n1', kind: 'RECEIVED', title: 'Batch received', description: 'BATCH-0005 · 10 items added to Room 4', createdAt: '5 min ago', read: false, targetAction: 'RECEIVE' },
  { id: 'n2', kind: 'AT_RISK', title: 'At-risk batch', description: 'BATCH-0001 expires in 12 days · 3 items remain', createdAt: '18 min ago', read: false, targetAction: 'CORRECTION' },
  { id: 'n3', kind: 'OUT_OF_STOCK', title: 'Item out of stock', description: 'CL-2040-5L has no remaining stock', createdAt: '1 hr ago', read: false, targetAction: 'RECEIVE' },
  { id: 'n4', kind: 'ROOM_MOVE', title: 'Room move completed', description: '8 items moved from Room 1 to Room 2', createdAt: '2 hrs ago', read: true, targetAction: 'ROOM_MOVE' },
]
