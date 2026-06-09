// src/store/authStore.js
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '../config/constants'

export const useAuthStore = create(
  // persist middleware: state localStorage mein save hota hai
  // page refresh ke baad bhi user logged in rahega
  persist(
    (set) => ({
      // ─── STATE ───────────────────────────────────────────
      user:            null,
      token:           null,
      isAuthenticated: false,

      // ─── ACTIONS ─────────────────────────────────────────

      // Login successful hone ke baad call karo
      setAuth: (user, token) => {
        localStorage.setItem(STORAGE_KEYS.TOKEN, token)
        set({ user, token, isAuthenticated: true })
      },

      // Logout
      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN)
        set({ user: null, token: null, isAuthenticated: false })
      },

      // User info update (profile changes ke liye)
      updateUser: (updates) =>
        set((state) => ({ user: { ...state.user, ...updates } })),
    }),
    {
      name: STORAGE_KEYS.USER, // localStorage key
      // Sirf yeh fields persist karo — token sensitive hai
      // isliye separate localStorage.setItem use kiya upar
      partialize: (state) => ({
        user:            state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)