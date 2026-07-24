import { create } from 'zustand'
import type { AuthUser } from '@stock-ledgerable/contracts'

interface AuthState {
  user: AuthUser | undefined
  token: string | undefined
  setSession: (user: AuthUser, token: string) => void
  updateProfile: (user: AuthUser) => void
  logout: () => void
}

const stored = localStorage.getItem('stock-ledgerable.session')
const initial = stored ? JSON.parse(stored) as { user: AuthUser; token: string } : undefined

export const useAuthStore = create<AuthState>(set => ({
  user: initial?.user,
  token: initial?.token,
  setSession: (user, token) => {
    localStorage.setItem('stock-ledgerable.session', JSON.stringify({ user, token }))
    set({ user, token })
  },
  updateProfile: user => set(state => {
    if (state.token) localStorage.setItem('stock-ledgerable.session', JSON.stringify({ user, token: state.token }))
    return { user }
  }),
  logout: () => {
    localStorage.removeItem('stock-ledgerable.session')
    set({ user: undefined, token: undefined })
  },
}))
