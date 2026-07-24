import jwt from 'jsonwebtoken'
import type { AuthUser, LoginInput } from '@stock-ledgerable/contracts'
import { AppError } from '../lib/errors.js'
import { userRepository } from '../repositories/user.repository.js'

const secret = process.env.JWT_SECRET ?? 'local-development-secret-change-for-client'

export function login(input: LoginInput) {
  const account = userRepository.authenticate(input.username, input.password)
  if (!account) throw new AppError(401, 'invalid_credentials', 'Incorrect username or password')
  const user: AuthUser = { id: account.id, name: account.name, username: account.username, email: account.email, role: account.role }
  const token = jwt.sign(user, secret, { expiresIn: '8h', issuer: 'stock-ledgerable-api', audience: 'stock-ledgerable-web' })
  return { user, token, expiresIn: 28_800 }
}

export function verifyAccessToken(token: string): AuthUser {
  try {
    return jwt.verify(token, secret, { issuer: 'stock-ledgerable-api', audience: 'stock-ledgerable-web' }) as AuthUser
  } catch {
    throw new AppError(401, 'invalid_token', 'Your session is invalid or expired')
  }
}
