import type { ErrorRequestHandler } from 'express'
import { AppError } from '../lib/errors.js'

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.status).json({ code: error.code, message: error.message, details: error.details, requestId: request.requestId })
    return
  }
  console.error(error)
  response.status(500).json({ code: 'internal_error', message: 'An unexpected error occurred', requestId: request.requestId })
}
