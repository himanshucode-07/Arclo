import { AlertOctagon, AlertTriangle, Info, CheckCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

// Config — ek jagah sab define
const SEVERITY_CONFIG = {
  critical: {
    label:  'Critical',
    icon:   AlertOctagon,
    class:  'bg-red-500/15 text-red-400 border-red-500/20',
    dotClass: 'bg-red-400',
  },
  high: {
    label:  'High',
    icon:   AlertTriangle,
    class:  'bg-orange-500/15 text-orange-400 border-orange-500/20',
    dotClass: 'bg-orange-400',
  },
  medium: {
    label:  'Medium',
    icon:   AlertTriangle,
    class:  'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
    dotClass: 'bg-yellow-400',
  },
  low: {
    label:  'Low',
    icon:   Info,
    class:  'bg-green-500/15 text-green-400 border-green-500/20',
    dotClass: 'bg-green-400',
  },
  info: {
    label:  'Info',
    icon:   CheckCircle,
    class:  'bg-blue-500/15 text-blue-400 border-blue-500/20',
    dotClass: 'bg-blue-400',
  },
}

export default function SeverityBadge({
  severity,
  showIcon  = true,
  showLabel = true,
  size      = 'md',  // 'sm' | 'md' | 'lg'
  className,
}) {
  const config = SEVERITY_CONFIG[severity?.toLowerCase()]
    || SEVERITY_CONFIG.info

  const Icon = config.icon

  const sizeClasses = {
    sm: 'px-1.5 py-0.5 text-2xs gap-1',
    md: 'px-2   py-1   text-xs  gap-1.5',
    lg: 'px-2.5 py-1   text-sm  gap-1.5',
  }

  const iconSize = { sm: 10, md: 12, lg: 14 }

  return (
    <span className={cn(
      'inline-flex items-center font-medium',
      'rounded-full border whitespace-nowrap',
      config.class,
      sizeClasses[size],
      className
    )}>
      {showIcon && (
        <Icon size={iconSize[size]} className="shrink-0" />
      )}
      {showLabel && config.label}
    </span>
  )
}