import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Shield,
  BarChart2,
  History,
  Settings,
} from 'lucide-react'

import { useScanStore } from '../../store/scanStore'
import { cn }           from '../../lib/cn'

const MOBILE_NAV = [
  { label: 'Home',      icon: LayoutDashboard, to: '/dashboard'          },
  { label: 'Review',    icon: Shield,          to: '/review',  dynamic: true },
  { label: 'Analytics', icon: BarChart2,        to: '/analytics'         },
  { label: 'History',   icon: History,          to: '/history', dynamic: true },
  { label: 'Settings',  icon: Settings,         to: '/settings'          },
]

export default function MobileNav() {
  const repoId = useScanStore((s) => s.repoId)

  return (
    <nav className={cn(
      // Sirf mobile par dikhao
      'md:hidden',
      // Fixed bottom bar
      'fixed bottom-0 left-0 right-0 z-30',
      'h-16 bg-surface-900/95 backdrop-blur-md',
      'border-t border-border-dark',
      'flex items-center justify-around px-2',
      // iPhone safe area ke liye
      'pb-safe'
    )}>
      {MOBILE_NAV.map(({ label, icon: Icon, to, dynamic }) => {
        const href = dynamic && repoId ? `${to}/${repoId}` : to
        const disabled = dynamic && !repoId

        return (
          <NavLink
            key={to}
            to={href}
            onClick={(e) => disabled && e.preventDefault()}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 px-3 py-2 rounded-xl',
                'transition-all duration-150 min-w-0',
                isActive && !disabled
                  ? 'text-primary-400'
                  : 'text-slate-500',
                disabled && 'opacity-30 cursor-not-allowed'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className={cn(
                  'p-1.5 rounded-lg transition-colors duration-150',
                  isActive && !disabled && 'bg-primary-500/15'
                )}>
                  <Icon size={18} />
                </div>
                <span className="text-2xs font-medium leading-none">
                  {label}
                </span>
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}