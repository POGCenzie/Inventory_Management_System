declare global {
  namespace Express {
    interface Request {
      tenantId: string
      requestId: string
      idempotencyKey?: string
      authUser?: {
        id: string
        name: string
        username: string
        email: string
        role: 'Admin' | 'User'
      }
    }
  }
}

export {}
