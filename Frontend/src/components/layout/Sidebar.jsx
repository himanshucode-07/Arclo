import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  History,
  BarChart2,
  GitBranch,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Zap,
  Shield,
} from 'lucide-react'

import { useUIStore }  from '../../store/uiStore'
import { useAuthStore } from '../../store/authStore'
import { useScanStore } from '../../store/scanStore'
import { cn }          from '../../lib/cn'

// ─── NAV ITEMS CONFIG ──────────────────────────────────────────
// Ek jagah define karo — sidebar automatically render karega
const NAV_ITEMS = [
  {
    label: 'Dashboard',
    icon:  LayoutDashboard,
    to:    '/dashboard',
    exact: true,
  },
  {
    label: 'Review',
    icon:  Shield,
    to:    '/review',
    // Review page sirf tab active hoga jab repoId ho
    dynamic: true,
  },
  {
    label: 'Dep. Graph',
    icon:  GitBranch,
    to:    '/graph',
    dynamic: true,
  },
  {
    label: 'History',
    icon:  History,
    to:    '/history',
    dynamic: true,
  },
  {
    label: 'Analytics',
    icon:  BarChart2,
    to:    '/analytics',
  },
]

const BOTTOM_ITEMS = [
  {
    label: 'Settings',
    icon:  Settings,
    to:    '/settings',
  },
]

// ─── SINGLE NAV ITEM ──────────────────────────────────────────
function SidebarItem({ item, isExpanded, repoId }) {
  // Dynamic routes ko repoId ke saath construct karo
  const to = item.dynamic && repoId
    ? `${item.to}/${repoId}`
    : item.to

  // Agar dynamic route hai aur repoId nahi hai
  // toh item disabled dikhao
  const isDisabled = item.dynamic && !repoId

  return (
    <NavLink
      to={to}
      onClick={(e) => isDisabled && e.preventDefault()}
      className={({ isActive }) =>
        cn(
          // Base styles
          'flex items-center gap-3 px-3 py-2.5 rounded-lg',
          'transition-all duration-150 group relative',
          'text-sm font-medium',

          // Active state
          isActive && !isDisabled
            ? 'bg-primary-500/15 text-primary-400 shadow-glow-sm'
            : 'text-slate-400 hover:text-slate-200 hover:bg-surface-800',

          // Disabled state
          isDisabled && 'opacity-40 cursor-not-allowed',

          // Collapsed sidebar mein center align
          !isExpanded && 'justify-center px-2'
        )
      }
    >
      {({ isActive }) => (
        <>
          {/* Icon */}
          <item.icon
            size={18}
            className={cn(
              'shrink-0 transition-colors duration-150',
              isActive && !isDisabled
                ? 'text-primary-400'
                : 'text-slate-500 group-hover:text-slate-300'
            )}
          />

          {/* Label — sirf expanded mode mein */}
          <AnimatePresence>
            {isExpanded && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{    opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden whitespace-nowrap"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>

          {/* Active indicator dot — collapsed mode mein */}
          {!isExpanded && isActive && !isDisabled && (
            <span className="absolute right-1 top-1/2 -translate-y-1/2
                             w-1 h-1 rounded-full bg-primary-400" />
          )}

          {/* Tooltip — collapsed mode mein hover par label dikhao */}
          {!isExpanded && (
            <div className={cn(
              'absolute left-full ml-3 px-2.5 py-1.5 rounded-md',
              'bg-surface-800 border border-border-dark',
              'text-xs text-slate-200 whitespace-nowrap',
              'opacity-0 group-hover:opacity-100',
              'pointer-events-none transition-opacity duration-150',
              'z-50 shadow-card'
            )}>
              {item.label}
              {isDisabled && (
                <span className="text-slate-500 ml-1">(scan first)</span>
              )}
            </div>
          )}
        </>
      )}
    </NavLink>
  )
}

// ─── MAIN SIDEBAR ─────────────────────────────────────────────
export default function Sidebar() {
  const sidebarOpen  = useUIStore((s)  => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const logout       = useAuthStore((s) => s.logout)
  const user         = useAuthStore((s) => s.user)
  const repoId       = useScanStore((s) => s.repoId)
  const navigate     = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <>
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 64 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className={cn(
          // Positioning
          'fixed left-0 top-0 h-full z-30',
          // Styling
          'bg-surface-900 border-r border-border-dark',
          'flex flex-col overflow-hidden',
          // Mobile: sidebar poora screen cover kare
          'md:relative md:translate-x-0',
          !sidebarOpen && '-translate-x-full md:translate-x-0'
        )}
      >
        {/* ── LOGO SECTION ──────────────────────────────── */}
        <div className={cn(
          'flex items-center h-14 px-4 border-b border-border-dark shrink-0',
          !sidebarOpen && 'justify-center px-2'
        )}>
          {/* Logo icon — always visible */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={cn(
              'flex items-center justify-center rounded-lg shrink-0',
              'w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500'
            )}>
              <Zap size={16} className="text-white" />
            </div>

            {/* Brand name — sirf expanded mein */}
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{    opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden"
                >
                  <span className="text-sm font-bold text-slate-100 tracking-tight">
                    Arclo
                  </span>
                  <span className="block text-2xs text-slate-500 leading-none">
                    AI Code Intelligence
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── MAIN NAV ──────────────────────────────────── */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto scrollbar-hide">

          {/* Section label — sirf expanded mein */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{    opacity: 0 }}
                className="px-3 mb-2 text-2xs font-semibold
                           text-slate-600 uppercase tracking-widest"
              >
                Navigation
              </motion.p>
            )}
          </AnimatePresence>

          {NAV_ITEMS.map((item) => (
            <SidebarItem
              key={item.to}
              item={item}
              isExpanded={sidebarOpen}
              repoId={repoId}
            />
          ))}
        </nav>

        {/* ── BOTTOM SECTION ────────────────────────────── */}
        <div className="px-2 py-3 border-t border-border-dark space-y-1">

          {BOTTOM_ITEMS.map((item) => (
            <SidebarItem
              key={item.to}
              item={item}
              isExpanded={sidebarOpen}
            />
          ))}

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg',
              'text-sm font-medium text-slate-400',
              'hover:text-red-400 hover:bg-red-500/10',
              'transition-all duration-150 group',
              !sidebarOpen && 'justify-center px-2'
            )}
          >
            <LogOut size={18} className="shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{    opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* User avatar + info */}
          {sidebarOpen && user && (
            <div className="flex items-center gap-2.5 px-3 py-2 mt-1
                            rounded-lg bg-surface-800/50">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br
                              from-primary-500 to-accent-500
                              flex items-center justify-center shrink-0">
                <span className="text-2xs font-bold text-white">
                  {user.name?.[0]?.toUpperCase() || 'A'}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate">
                  {user.name || 'Developer'}
                </p>
                <p className="text-2xs text-slate-500 truncate">
                  {user.email || 'user@arclo.dev'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── COLLAPSE TOGGLE BUTTON ────────────────────── */}
        {/* Desktop par hi dikhega */}
        <button
          onClick={toggleSidebar}
          className={cn(
            'hidden md:flex absolute -right-3 top-20',
            'w-6 h-6 rounded-full',
            'bg-surface-800 border border-border-dark',
            'items-center justify-center',
            'text-slate-400 hover:text-slate-200',
            'transition-colors duration-150',
            'shadow-card z-10'
          )}
        >
          {sidebarOpen
            ? <ChevronLeft  size={12} />
            : <ChevronRight size={12} />
          }
        </button>

      </motion.aside>
    </>
  )
}