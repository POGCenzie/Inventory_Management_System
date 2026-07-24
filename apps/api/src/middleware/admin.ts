import type { RequestHandler } from 'express'
import { AppError } from '../lib/errors.js'

export const requireAdmin: RequestHandler = (request, _response, next) => {
  if (request.authUser?.role !== 'Admin') return next(new AppError(403, 'admin_required', 'Administrator access is required'))
  next()
}
