import {
  ShieldAlert,
  Zap,
  Bug,
  Code2,
  Wrench,
  HelpCircle,
} from 'lucide-react'
import { cn } from '../../lib/cn'

const CATEGORY_CONFIG = {
  security: {
    icon:  ShieldAlert,
    label: 'Security',
    class: 'bg-orange-500/15 text-orange-400',
  },
  performance: {
    icon:  Zap,
    label: 'Performance',
    class: 'bg-blue-500/15 text-blue-400',
  },
  logic: {
    icon:  Bug,
    label: 'Logic Bug',
    class: 'bg-red-500/15 text-red-400',
  },
  syntax: {
    icon:  Code2,
    label: 'Syntax',
    class: 'bg-purple-500/15 text-purple-400',
  },
  maintainability: {
    icon:  Wrench,
    label: 'Maintainability',
    class: 'bg-green-500/15 text-green-400',
  },
}

export default function CategoryIcon({
  category,
  showLabel = false,
  size = 'md',
  className,
}) {
  const config = CATEGORY_CONFIG[category?.toLowerCase()]
    || { icon: HelpCircle, label: category, class: 'bg-surface-800 text-slate-400' }

  const Icon = config.icon
  const iconSize = { sm: 12, md: 14, lg: 16 }
  const padSize  = { sm: 'p-1.5', md: 'p-2', lg: 'p-2.5' }

  return (
    <div className={cn(
      'inline-flex items-center gap-2',
      className
    )}>
      <div className={cn(
        'rounded-lg shrink-0 flex items-center justify-center',
        config.class,
        padSize[size]
      )}>
        <Icon size={iconSize[size]} />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-400">
          {config.label}
        </span>
      )}
    </div>
  )
}