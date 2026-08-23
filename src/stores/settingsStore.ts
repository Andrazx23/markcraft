import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings } from '../types/editor'

interface SettingsStore extends AppSettings {
  setTheme: (theme: AppSettings['theme']) => void
  setViewMode: (mode: AppSettings['viewMode']) => void
  setSplitRatio: (ratio: number) => void
  toggleFocusMode: () => void
  toggleSidebar: () => void
  setSidebarTab: (tab: AppSettings['sidebarTab']) => void
  setCustomCSS: (css: string) => void
  applyTheme: () => void
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      theme: 'auto',
      viewMode: 'split',
      splitRatio: 50,
      focusMode: false,
      sidebarOpen: false,
      sidebarTab: 'outline',
      customCSS: '',

      setTheme: (theme) => {
        set({ theme })
        get().applyTheme()
      },

      setViewMode: (mode) => set({ viewMode: mode }),

      setSplitRatio: (ratio) => set({ splitRatio: ratio }),

      toggleFocusMode: () => {
        set((s) => {
          const newFocus = !s.focusMode
          return {
            focusMode: newFocus,
            sidebarOpen: newFocus ? false : s.sidebarOpen,
          }
        })
      },

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      setSidebarTab: (tab) => set({ sidebarTab: tab, sidebarOpen: true }),

      setCustomCSS: (css) => set({ customCSS: css }),

      applyTheme: () => {
        const { theme } = get()
        const root = document.documentElement
        root.classList.remove('light', 'dark')
        if (theme === 'dark') {
          root.classList.add('dark')
        } else if (theme === 'auto') {
          if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            root.classList.add('dark')
          }
        } else {
          root.classList.add('light')
        }
      },
    }),
    {
      name: 'markcraft-settings',
      partialize: (s) => ({
        theme: s.theme,
        viewMode: s.viewMode,
        splitRatio: s.splitRatio,
        customCSS: s.customCSS,
      }),
    }
  )
)
