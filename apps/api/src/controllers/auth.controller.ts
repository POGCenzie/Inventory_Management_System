import type { RequestHandler } from 'express'
import type { LoginInput } from '@stock-ledgerable/contracts'
import { login } from '../services/auth.service.js'

export const loginController: RequestHandler = (request, response, next) => {
  try { response.json(login(request.body as LoginInput)) }
  catch (error) { next(error) }
}
