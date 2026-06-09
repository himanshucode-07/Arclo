// src/mock/mockAuth.js
// Dev mode mein seedha logged-in start karo
// Production mein yeh file use nahi hogi

import { MOCK_USER } from './mockData'

export function setupMockAuth(authStore) {
  // Sirf dev mein aur sirf agar already logged in nahi ho
  if (
    import.meta.env.DEV &&
    !authStore.getState().isAuthenticated
  ) {
    authStore.getState().setAuth(MOCK_USER, 'mock_jwt_token_arclo_dev')
    console.log('[DEV] Mock auth applied — logged in as', MOCK_USER.name)
  }
}