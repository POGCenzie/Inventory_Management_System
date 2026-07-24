import { useEffect } from 'react'
import { AppShell } from './components/layout/AppShell'
import { CommandPalette } from './components/layout/CommandPalette'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { ProductListPage } from './features/products/ProductListPage'
import { RoomsPage } from './features/rooms/RoomsPage'
import { BatchManagerPage } from './features/batches/BatchManagerPage'
import { ValuationPage } from './features/valuation/ValuationPage'
import { StockActionsPage } from './features/stock/StockActionsPage'
import { LogsPage } from './features/logs/LogsPage'
import { LoginPage } from './features/auth/LoginPage'
import { UserManagementPage } from './features/users/UserManagementPage'
import { GitHubMergePage } from './features/github/GitHubMergePage'
import { useUiStore, type PageId } from './store/ui-store'
import { useAuthStore } from './store/auth-store'
import { useLiveInventory } from './lib/live-sync'

const pages: Record<PageId, () => JSX.Element> = {
  dashboard: DashboardPage,
  products: ProductListPage,
  rooms: RoomsPage,
  stock: StockActionsPage,
  batches: BatchManagerPage,
  valuation: ValuationPage,
  logs: LogsPage,
  users: UserManagementPage,
  github: GitHubMergePage,
}

export function App() {
  const activePage = useUiStore(state => state.activePage)
  const setPage = useUiStore(state => state.setPage)
  const setCommandOpen = useUiStore(state => state.setCommandOpen)
  const user = useAuthStore(state => state.user)
  const adminOnlyPage = activePage === 'users' || activePage === 'github'
  const Page = adminOnlyPage && user?.role !== 'Admin' ? DashboardPage : pages[activePage]
  useLiveInventory()

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(true)
      }
      if (event.key === 'Escape') setCommandOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setCommandOpen])

  useEffect(() => {
    if (adminOnlyPage && user?.role !== 'Admin') setPage('dashboard')
  }, [adminOnlyPage, user?.role, setPage])

  if (!user) return <LoginPage />
  return (
    <AppShell>
      <div key={activePage} className="page-slide-in">
        <Page />
      </div>
      <CommandPalette />
    </AppShell>
  )
}
