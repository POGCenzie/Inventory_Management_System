import type { Server } from 'socket.io'
import type { InventoryEvent } from '@stock-ledgerable/contracts'

let io: Server | undefined

export function registerSocketServer(server: Server) {
  io = server
}

export function publishInventoryEvent(tenantId: string, event: InventoryEvent) {
  io?.to(`tenant:${tenantId}`).emit('inventory:event', event)
}
