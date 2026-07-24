import {
  ArrowLeftRight, Boxes, ChartNoAxesCombined, FileClock, LayoutDashboard,
  Github, PackageSearch, UsersRound, Warehouse,
} from 'lucide-react'
import type { PageId } from '../../store/ui-store'
import type { LucideIcon } from 'lucide-react'

export interface NavGroup {
  label: string
  items: Array<{ id: PageId; label: string; icon: LucideIcon; count?: number; adminOnly?: boolean }>
}

export const navGroups: NavGroup[] = [
  { label: 'OVERVIEW', items: [{ id: 'dashboard', label: 'Command center', icon: LayoutDashboard }] },
  {
    label: 'INVENTORY',
    items: [
      { id: 'products', label: 'Items & catalog', icon: Boxes },
      { id: 'rooms', label: 'Building rooms', icon: Warehouse },
      { id: 'batches', label: 'Batches', icon: PackageSearch, count: 3 },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [{ id: 'stock', label: 'Stock actions', icon: ArrowLeftRight }],
  },
  {
    label: 'REPORTING',
    items: [
      { id: 'valuation', label: 'Stock valuation', icon: ChartNoAxesCombined },
      { id: 'logs', label: 'Movement & activity logs', icon: FileClock },
    ],
  },
  {
    label: 'ADMINISTRATION',
    items: [
      { id: 'users', label: 'User management', icon: UsersRound, adminOnly: true },
      { id: 'github', label: 'GitHub merges', icon: Github, adminOnly: true },
    ],
  },
]

export const pageTitles: Record<PageId, string> = {
  dashboard: 'Command center',
  products: 'Items & catalog',
  rooms: 'Building rooms',
  stock: 'Stock actions',
  batches: 'Batches',
  valuation: 'Stock valuation',
  logs: 'Movement & activity logs',
  users: 'User management',
  github: 'GitHub merges',
}
