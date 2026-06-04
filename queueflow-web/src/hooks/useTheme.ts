import { useEffect } from 'react'
import { useThemeStore } from '@/stores/themeStore'

export function useTheme() {
  const { theme, resolvedTheme, setTheme, toggleTheme, initTheme } = useThemeStore()

  useEffect(() => {
    initTheme()
  }, [initTheme])

  return { theme, resolvedTheme, setTheme, toggleTheme }
}
