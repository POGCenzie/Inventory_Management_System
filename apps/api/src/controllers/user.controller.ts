import type { RequestHandler } from 'express'
import type { ProfileUpdateInput, UserCreateInput, UserUpdateInput } from '@stock-ledgerable/contracts'
import { AppError } from '../lib/errors.js'
import { userRepository } from '../repositories/user.repository.js'

export const listUsersController: RequestHandler = (_request, response) => {
  response.json({ users: userRepository.list() })
}

export const createUserController: RequestHandler = (request, response, next) => {
  try { response.status(201).json({ user: userRepository.create(request.body as UserCreateInput) }) }
  catch (error) { next(error) }
}

export const updateUserController: RequestHandler = (request, response, next) => {
  try { response.json({ user: userRepository.update(String(request.params.id), request.body as UserUpdateInput) }) }
  catch (error) { next(error) }
}

export const updateProfileController: RequestHandler = (request, response, next) => {
  try {
    if (!request.authUser) throw new AppError(401, 'authentication_required', 'Sign in to continue')
    response.json({ user: userRepository.updateProfile(request.authUser.id, request.body as ProfileUpdateInput) })
  } catch (error) { next(error) }
}
