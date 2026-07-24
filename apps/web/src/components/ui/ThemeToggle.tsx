import { Moon, Sun } from 'lucide-react'
import { useThemeStore } from '../../store/theme-store'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useThemeStore()
  return (
    <button className={`icon-button ${className}`} onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
      {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
    </button>
  )
}
