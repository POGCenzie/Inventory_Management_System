import type { ManagedUser, UserCreateInput, UserUpdateInput } from '@stock-ledgerable/contracts'
import { AppError } from '../lib/errors.js'

interface StoredUser extends ManagedUser { password: string }

const users: StoredUser[] = [
  { id: '8e5fb44c-c386-4d6e-8a6d-2f1096988b03', name: 'Alex Ramos', username: 'admin', email: 'admin@stockledgerable.local', role: 'Admin', password: 'admin123', isActive: true, createdAt: '2026-01-10T08:00:00Z', lastLoginAt: '2026-07-23T01:40:00Z' },
  { id: '3ee2b98e-03f5-4ff6-b038-f0a27fc97a40', name: 'Inventory User', username: 'user', email: 'user@stockledgerable.local', role: 'User', password: 'user123', isActive: true, createdAt: '2026-02-14T05:30:00Z', lastLoginAt: '2026-07-22T07:18:00Z' },
  { id: '2bd4d957-5cb9-43cc-bfcf-482904d15cc2', name: 'Maria Santos', username: 'maria', email: 'maria@stockledgerable.local', role: 'User', password: 'temporary123', isActive: true, createdAt: '2026-04-02T03:20:00Z', lastLoginAt: '2026-07-23T01:18:00Z' },
  { id: '70cb6aed-4664-4656-af78-6fa2e1a1995d', name: 'Former Clerk', username: 'former.clerk', email: 'former@stockledgerable.local', role: 'User', password: 'disabled123', isActive: false, createdAt: '2026-02-01T08:00:00Z' },
]

const publicUser = ({ password: _password, ...user }: StoredUser): ManagedUser => user

export const userRepository = {
  authenticate(username: string, password: string) {
    const user = users.find(item => item.username.toLowerCase() === username.toLowerCase() && item.password === password)
    if (!user || !user.isActive) return undefined
    user.lastLoginAt = new Date().toISOString()
    return publicUser(user)
  },
  list: () => users.map(publicUser),
  get: (id: string) => {
    const user = users.find(item => item.id === id)
    return user ? publicUser(user) : undefined
  },
  create(input: UserCreateInput) {
    if (users.some(user => user.username.toLowerCase() === input.username.toLowerCase())) throw new AppError(409, 'username_exists', 'That username is already in use')
    if (users.some(user => user.email.toLowerCase() === input.email.toLowerCase())) throw new AppError(409, 'email_exists', 'That email address is already in use')
    const user: StoredUser = { id: crypto.randomUUID(), ...input, isActive: true, createdAt: new Date().toISOString() }
    users.push(user)
    return publicUser(user)
  },
  update(id: string, input: UserUpdateInput) {
    const user = users.find(item => item.id === id)
    if (!user) throw new AppError(404, 'user_not_found', 'User was not found')
    if (input.email && users.some(item => item.id !== id && item.email.toLowerCase() === input.email!.toLowerCase())) throw new AppError(409, 'email_exists', 'That email address is already in use')
    Object.assign(user, input)
    return publicUser(user)
  },
  updateProfile(id: string, input: { name: string; email: string }) {
    return this.update(id, input)
  },
}
