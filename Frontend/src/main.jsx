// src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import App from './App'

// Dev mock auth
import { setupMockAuth } from './mock/mockAuth'
import { useAuthStore }  from './store/authStore'

// Dev mode mein auto login
setupMockAuth(useAuthStore)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)