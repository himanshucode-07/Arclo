// src/store/uiStore.js
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '../config/constants'

export const useUIStore = create(
  persist(
    (set) => ({
      // ─── STATE ─────────────────────────────────────────────
      sidebarOpen:   true,    // Desktop sidebar expanded/collapsed
      theme:         'dark',  // 'dark' | 'light'
      activeModal:   null,    // Kaunsa modal open hai

      // ─── ACTIONS ───────────────────────────────────────────
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setSidebar: (open) => set({ sidebarOpen: open }),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        })),

      openModal:  (name) => set({ activeModal: name }),
      closeModal: ()     => set({ activeModal: null }),
    }),
    {
      name: STORAGE_KEYS.THEME,
      partialize: (state) => ({
        theme:       state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
)