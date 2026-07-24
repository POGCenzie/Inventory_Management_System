import type { RequestHandler } from 'express'
import { AppError } from '../lib/errors.js'
import { verifyAccessToken } from '../services/auth.service.js'

export const requireAuth: RequestHandler = (request, _response, next) => {
  const header = request.header('Authorization')
  if (!header?.startsWith('Bearer ')) return next(new AppError(401, 'authentication_required', 'Sign in to continue'))
  request.authUser = verifyAccessToken(header.slice(7))
  next()
}
