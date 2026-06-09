import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

import Sidebar   from './Sidebar'
import TopBar    from './TopBar'
import MobileNav from './MobileNav'
import { ToastContainer } from '../feedback/Toast'

import { useUIStore } from '../../store/uiStore'
import { cn }         from '../../lib/cn'

export default function AppLayout() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const location    = useLocation()
  const setSidebar  = useUIStore((s) => s.setSidebar)

  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebar(false)
    }
  }, [location.pathname])

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">

      <Sidebar />

      <div className={cn('flex flex-col flex-1 min-w-0 transition-all duration-250')}>
        <TopBar />

        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{    opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <MobileNav />

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{    opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebar(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Toast notifications — sabse last mein, har cheez ke upar render hoga */}
      <ToastContainer />

    </div>
  )
}