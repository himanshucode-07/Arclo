import { useLocation } from 'react-router-dom'
import {
  Sun,
  Moon,
  Bell,
  Menu,
  Search,
  ChevronRight,
} from 'lucide-react'

import { useUIStore }  from '../../store/uiStore'
import { useScanStore } from '../../store/scanStore'
import { cn }          from '../../lib/cn'

// Route se page title nikalna
function getPageTitle(pathname, repoId) {
  if (pathname.startsWith('/dashboard'))  return 'Dashboard'
  if (pathname.startsWith('/review'))     return 'Code Review'
  if (pathname.startsWith('/graph'))      return 'Dependency Graph'
  if (pathname.startsWith('/history'))    return 'Fix History'
  if (pathname.startsWith('/analytics'))  return 'Analytics'
  if (pathname.startsWith('/settings'))   return 'Settings'
  return 'Arclo'
}

export default function TopBar() {
  const location      = useLocation()
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const toggleTheme   = useUIStore((s) => s.toggleTheme)
  const theme         = useUIStore((s) => s.theme)
  const repoId        = useScanStore((s) => s.repoId)
  const repoUrl       = useScanStore((s) => s.repoUrl)

  const pageTitle = getPageTitle(location.pathname, repoId)

  // Repo name URL se extract karo
  // "https://github.com/user/my-repo" → "my-repo"
  const repoName = repoUrl
    ? repoUrl.split('/').filter(Boolean).pop()
    : null

  return (
    <header className={cn(
      'h-14 flex items-center justify-between',
      'px-4 md:px-6',
      'bg-surface-900/80 backdrop-blur-md',
      'border-b border-border-dark',
      'shrink-0 z-10',
      'sticky top-0'
    )}>

      {/* ── LEFT: Hamburger + Breadcrumb ──────────────── */}
      <div className="flex items-center gap-3 min-w-0">

        {/* Mobile hamburger */}
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-md text-slate-400
                     hover:text-slate-200 hover:bg-surface-800
                     transition-colors duration-150 md:hidden"
        >
          <Menu size={18} />
        </button>

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-slate-500 text-sm">Arclo</span>
          <ChevronRight size={14} className="text-slate-600 shrink-0" />
          <span className="text-sm font-semibold text-slate-200 truncate">
            {pageTitle}
          </span>

          {/* Repo name — agar scan chal raha hai toh dikhao */}
          {repoName && (
            <>
              <ChevronRight size={14} className="text-slate-600 shrink-0" />
              <span className="text-sm text-primary-400 font-mono truncate
                               hidden sm:block">
                {repoName}
              </span>
            </>
          )}
        </div>
      </div>

      {/* ── RIGHT: Actions ────────────────────────────── */}
      <div className="flex items-center gap-1.5">

        {/* Search — md+ par dikhega */}
        <button className={cn(
          'hidden md:flex items-center gap-2',
          'px-3 py-1.5 rounded-lg',
          'bg-surface-800 border border-border-dark',
          'text-sm text-slate-500',
          'hover:border-border-secondary hover:text-slate-400',
          'transition-all duration-150',
          'w-48'
        )}>
          <Search size={14} />
          <span className="flex-1 text-left text-xs">Search...</span>
          <kbd className="text-2xs bg-surface-900 px-1.5 py-0.5
                          rounded border border-border-dark text-slate-600">
            ⌘K
          </kbd>
        </button>

        {/* Notification bell */}
        <button className={cn(
          'relative p-2 rounded-lg',
          'text-slate-400 hover:text-slate-200',
          'hover:bg-surface-800',
          'transition-colors duration-150'
        )}>
          <Bell size={17} />
          {/* Notification dot */}
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5
                           rounded-full bg-primary-500" />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className={cn(
            'p-2 rounded-lg',
            'text-slate-400 hover:text-slate-200',
            'hover:bg-surface-800',
            'transition-colors duration-150'
          )}
          aria-label="Toggle theme"
        >
          {theme === 'dark'
            ? <Sun  size={17} />
            : <Moon size={17} />
          }
        </button>

      </div>
    </header>
  )
}