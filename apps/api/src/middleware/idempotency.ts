import { createHash } from 'node:crypto'
import type { RequestHandler } from 'express'
import { AppError } from '../lib/errors.js'
import { idempotencyRepository } from '../repositories/idempotency.repository.js'

export const requireIdempotency: RequestHandler = (request, response, next) => {
  const key = request.idempotencyKey
  if (!key) return next(new AppError(400, 'missing_idempotency_key', 'Idempotency-Key header is required'))
  const requestHash = createHash('sha256').update(JSON.stringify(request.body)).digest('hex')
  const existing = idempotencyRepository.get(request.tenantId, key)
  if (existing) {
    if (existing.requestHash !== requestHash) return next(new AppError(409, 'idempotency_key_reused', 'Idempotency key was already used with a different payload'))
    response.status(existing.status).json(existing.body)
    return
  }

  const originalJson = response.json.bind(response)
  response.json = (body: unknown) => {
    if (response.statusCode < 500) idempotencyRepository.save(request.tenantId, key, { requestHash, status: response.statusCode, body, expiresAt: Date.now() + 24 * 60 * 60 * 1000 })
    return originalJson(body)
  }
  next()
}
