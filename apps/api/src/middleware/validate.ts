import type { RequestHandler } from 'express'
import type { ZodTypeAny } from 'zod'
import { AppError } from '../lib/errors.js'

export function validateBody(schema: ZodTypeAny): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body)
    if (!result.success) return next(new AppError(422, 'validation_failed', 'Request body is invalid', result.error.flatten()))
    request.body = result.data
    next()
  }
}
