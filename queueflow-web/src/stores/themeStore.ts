import { create } from 'zustand'

type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  initTheme: () => void
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') return getSystemTheme()
  return theme
}

function applyTheme(resolved: 'light' | 'dark') {
  const root = document.documentElement
  if (resolved === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'system',
  resolvedTheme: 'light',

  setTheme: (theme) => {
    localStorage.setItem('queueflow-theme', theme)
    const resolved = resolveTheme(theme)
    applyTheme(resolved)
    set({ theme, resolvedTheme: resolved })
  },

  toggleTheme: () => {
    const { resolvedTheme, setTheme } = get()
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  },

  initTheme: () => {
    const saved = (localStorage.getItem('queueflow-theme') as Theme) || 'system'
    const resolved = resolveTheme(saved)
    applyTheme(resolved)
    set({ theme: saved, resolvedTheme: resolved })

    // 监听系统主题变化
    if (typeof window !== 'undefined') {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        const { theme, setTheme } = get()
        if (theme === 'system') {
          setTheme('system')
        }
      })
    }
  },
}))
