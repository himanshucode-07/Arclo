// src/App.jsx — Final version
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import AppLayout     from './components/layout/AppLayout'
import ErrorBoundary from './components/feedback/ErrorBoundary'

import LoginPage     from './pages/Auth/LoginPage'
import DashboardPage from './pages/Dashboard/DashboardPage'
import ReviewPage    from './pages/Review/ReviewPage'
import GraphPage     from './pages/Graph/GraphPage'
import HistoryPage   from './pages/History/HistoryPage'
import AnalyticsPage from './pages/Analytics/AnalyticsPage'
import SettingsPage  from './pages/Settings/SettingsPage'

import { useAuthStore } from './store/authStore'
import { useUIStore }   from './store/uiStore'

function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const theme = useUIStore((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>

          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />

            <Route path="dashboard" element={
              <ErrorBoundary><DashboardPage /></ErrorBoundary>
            } />
            <Route path="review/:repoId" element={
              <ErrorBoundary><ReviewPage /></ErrorBoundary>
            } />
            <Route path="graph/:repoId" element={
              <ErrorBoundary><GraphPage /></ErrorBoundary>
            } />
            <Route path="history/:repoId" element={
              <ErrorBoundary><HistoryPage /></ErrorBoundary>
            } />
            <Route path="analytics" element={
              <ErrorBoundary><AnalyticsPage /></ErrorBoundary>
            } />
            <Route path="settings" element={
              <ErrorBoundary><SettingsPage /></ErrorBoundary>
            } />

          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}