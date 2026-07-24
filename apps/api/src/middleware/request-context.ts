import type { RequestHandler } from 'express'
import { AppError } from '../lib/errors.js'

export const requestContext: RequestHandler = (request, response, next) => {
  const tenantId = request.header('X-Tenant-ID')
  if (!tenantId) return next(new AppError(400, 'missing_tenant', 'X-Tenant-ID header is required'))
  request.tenantId = tenantId
  request.requestId = request.header('X-Request-ID') ?? crypto.randomUUID()
  const idempotencyKey = request.header('Idempotency-Key')
  if (idempotencyKey) request.idempotencyKey = idempotencyKey
  response.setHeader('X-Request-ID', request.requestId)
  next()
}
