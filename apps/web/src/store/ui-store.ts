import { create } from 'zustand'

export type PageId = 'dashboard' | 'products' | 'rooms' | 'stock' | 'batches' | 'valuation' | 'logs' | 'users' | 'github'
export type StockActionMode = 'RECEIVE' | 'ROOM_MOVE' | 'CORRECTION'

interface UiState {
  activePage: PageId
  sidebarCollapsed: boolean
  mobileNavOpen: boolean
  commandOpen: boolean
  productModalOpen: boolean
  profileOpen: boolean
  stockActionMode: StockActionMode
  setPage: (page: PageId) => void
  toggleSidebar: () => void
  setMobileNav: (open: boolean) => void
  setCommandOpen: (open: boolean) => void
  setProductModalOpen: (open: boolean) => void
  setProfileOpen: (open: boolean) => void
  openStockAction: (mode: StockActionMode) => void
}

export const useUiStore = create<UiState>(set => ({
  activePage: 'dashboard',
  sidebarCollapsed: false,
  mobileNavOpen: false,
  commandOpen: false,
  productModalOpen: false,
  profileOpen: false,
  stockActionMode: 'RECEIVE',
  setPage: activePage => set({ activePage, mobileNavOpen: false }),
  toggleSidebar: () => set(state => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setMobileNav: mobileNavOpen => set({ mobileNavOpen }),
  setCommandOpen: commandOpen => set({ commandOpen }),
  setProductModalOpen: productModalOpen => set({ productModalOpen }),
  setProfileOpen: profileOpen => set({ profileOpen }),
  openStockAction: stockActionMode => set({ stockActionMode, activePage: 'stock', mobileNavOpen: false }),
}))
