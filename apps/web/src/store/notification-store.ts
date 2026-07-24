import { create } from 'zustand'
import type { AppNotification } from '@stock-ledgerable/contracts'
import { notifications as initialNotifications } from '../lib/mock-data'

interface NotificationState {
  items: AppNotification[]
  markRead: (id: string) => void
  markAllRead: () => void
  add: (notification: AppNotification) => void
}

export const useNotificationStore = create<NotificationState>(set => ({
  items: initialNotifications,
  markRead: id => set(state => ({ items: state.items.map(item => item.id === id ? { ...item, read: true } : item) })),
  markAllRead: () => set(state => ({ items: state.items.map(item => ({ ...item, read: true })) })),
  add: notification => set(state => ({ items: [notification, ...state.items] })),
}))
