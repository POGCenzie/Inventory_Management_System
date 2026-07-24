import { useQuery } from '@tanstack/react-query'
import type { Batch } from '@stock-ledgerable/contracts'
import { apiClient } from '../lib/api-client'
import { batches as fallbackBatches } from '../lib/mock-data'

export function useBatches() {
  return useQuery({
    queryKey: ['batches'],
    queryFn: () => apiClient<{ batches: Batch[] }>('/api/v1/batches'),
    placeholderData: { batches: fallbackBatches },
  })
}
