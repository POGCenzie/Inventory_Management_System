interface StoredResponse { requestHash: string; status: number; body: unknown; expiresAt: number }
const records = new Map<string, StoredResponse>()

export const idempotencyRepository = {
  get: (tenantId: string, key: string) => records.get(`${tenantId}:${key}`),
  save: (tenantId: string, key: string, value: StoredResponse) => records.set(`${tenantId}:${key}`, value),
}
