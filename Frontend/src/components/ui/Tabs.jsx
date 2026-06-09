import { createContext, useContext, useState } from 'react'
import { motion } from 'framer-motion'
import { cn }     from '../../lib/cn'

const TabsContext = createContext(null)

// ─── ROOT ────────────────────────────────────────────────────
function Tabs({ defaultTab, children, className }) {
  const [active, setActive] = useState(defaultTab)
  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

// ─── TAB LIST ────────────────────────────────────────────────
function TabList({ children, className }) {
  return (
    <div className={cn(
      'flex items-center gap-1',
      'bg-surface-900 border border-border-dark',
      'rounded-xl p-1 w-fit',
      className
    )}>
      {children}
    </div>
  )
}

// ─── SINGLE TAB ──────────────────────────────────────────────
function Tab({ value, children, icon: Icon }) {
  const { active, setActive } = useContext(TabsContext)
  const isActive = active === value

  return (
    <button
      onClick={() => setActive(value)}
      className={cn(
        'relative flex items-center gap-2',
        'px-4 py-2 rounded-lg text-sm font-medium',
        'transition-colors duration-150',
        isActive
          ? 'text-slate-200'
          : 'text-slate-500 hover:text-slate-300'
      )}
    >
      {/* Active background */}
      {isActive && (
        <motion.div
          layoutId="active-tab"
          className="absolute inset-0 bg-surface-700
                     border border-border-secondary rounded-lg"
          transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-2">
        {Icon && <Icon size={14} />}
        {children}
      </span>
    </button>
  )
}

// ─── TAB PANEL ───────────────────────────────────────────────
function TabPanel({ value, children }) {
  const { active } = useContext(TabsContext)
  if (active !== value) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1,  y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  )
}

Tabs.List  = TabList
Tabs.Tab   = Tab
Tabs.Panel = TabPanel

export default Tabs