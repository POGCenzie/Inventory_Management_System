export interface ApiErrorPayload {
  code: string
  message: string
  details?: unknown
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload?: ApiErrorPayload,
  ) {
    super(message)
  }
}

export async function apiClient<T>(path: string, init?: RequestInit): Promise<T> {
  const session = localStorage.getItem('stock-ledgerable.session')
  const token = session ? (JSON.parse(session) as { token?: string }).token : undefined
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-ID': 'acme-global',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  })

  const payload = await response.json() as T | ApiErrorPayload
  if (!response.ok) {
    const error = payload as ApiErrorPayload
    throw new ApiError(error.message ?? 'Request failed', response.status, error)
  }
  return payload as T
}
