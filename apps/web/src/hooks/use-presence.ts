import { useEffect, useState } from 'react'

export function usePresence(open: boolean, exitDuration = 220) {
  const [mounted, setMounted] = useState(open)

  useEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    if (!mounted) return

    const timeout = window.setTimeout(() => setMounted(false), exitDuration)
    return () => window.clearTimeout(timeout)
  }, [exitDuration, mounted, open])

  return mounted
}
