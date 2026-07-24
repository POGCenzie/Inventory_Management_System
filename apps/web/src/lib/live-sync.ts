import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { io } from 'socket.io-client'
import type { InventoryEvent } from '@stock-ledgerable/contracts'
import { useNotificationStore } from '../store/notification-store'

const socket = io({ autoConnect: false, transports: ['websocket', 'polling'] })

export function useLiveInventory(): 'connected' | 'disconnected' {
  const queryClient = useQueryClient()

  useEffect(() => {
    socket.connect()
    const handleEvent = (event: InventoryEvent) => {
      void queryClient.invalidateQueries({ queryKey: ['inventory'] })
      if (event.type === 'batch.received') void queryClient.invalidateQueries({ queryKey: ['batches'] })
      if (event.type === 'movement.created') void queryClient.invalidateQueries({ queryKey: ['movements'] })
      if (event.type === 'batch.received') useNotificationStore.getState().add({ id: crypto.randomUUID(), kind: 'RECEIVED', title: 'Batch received', description: `${event.payload.batchCode} was added to inventory`, createdAt: 'Just now', read: false, targetAction: 'RECEIVE' })
      if (event.type === 'movement.created' && event.payload.action === 'ROOM_MOVE') useNotificationStore.getState().add({ id: crypto.randomUUID(), kind: 'ROOM_MOVE', title: 'Room move completed', description: 'Batch custody was moved to another room', createdAt: 'Just now', read: false, targetAction: 'ROOM_MOVE' })
      if (event.type === 'inventory.updated' && event.payload.available === 0) useNotificationStore.getState().add({ id: crypto.randomUUID(), kind: 'OUT_OF_STOCK', title: 'Item out of stock', description: 'Available quantity has reached zero', createdAt: 'Just now', read: false, targetAction: 'RECEIVE' })
    }
    socket.on('inventory:event', handleEvent)
    return () => {
      socket.off('inventory:event', handleEvent)
      socket.disconnect()
    }
  }, [queryClient])

  return socket.connected ? 'connected' : 'disconnected'
}
