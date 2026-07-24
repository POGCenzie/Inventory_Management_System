import { useQuery } from '@tanstack/react-query'
import type { ManagedRoom } from '@stock-ledgerable/contracts'
import { apiClient } from '../lib/api-client'
import { rooms as fallbackRooms } from '../lib/mock-data'

export function useRooms() {
  return useQuery({
    queryKey: ['rooms'],
    queryFn: () => apiClient<{ rooms: ManagedRoom[] }>('/api/v1/rooms'),
    placeholderData: { rooms: fallbackRooms },
  })
}
