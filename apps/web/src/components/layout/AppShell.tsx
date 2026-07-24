import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useUiStore } from '../../store/ui-store'
import { ProfileModal } from '../../features/profile/ProfileModal'

export function AppShell({ children }: { children: ReactNode }) {
  const collapsed = useUiStore(state => state.sidebarCollapsed)
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className={`min-h-screen transition-[margin] duration-300 ${collapsed ? 'lg:ml-[76px]' : 'lg:ml-[260px]'}`}>
        <Topbar />
        <div className="mx-auto w-full max-w-[1440px] p-4 pb-14 sm:p-6">{children}</div>
      </main>
      <ProfileModal />
    </div>
  )
}
