import { motion } from 'framer-motion'
import { cn }     from '../../lib/cn'

export default function Progress({
  value,           // 0-100
  max      = 100,
  color    = 'primary', // 'primary' | 'success' | 'warning' | 'danger'
  size     = 'md',      // 'sm' | 'md' | 'lg'
  animated = true,
  showValue = false,
  label,
  className,
}) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))

  const colors = {
    primary: 'bg-primary-500',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    danger:  'bg-red-500',
  }

  const heights = {
    sm: 'h-1',
    md: 'h-1.5',
    lg: 'h-2.5',
  }

  return (
    <div className={cn('space-y-1', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && (
            <span className="text-2xs text-slate-500">{label}</span>
          )}
          {showValue && (
            <span className="text-2xs font-mono text-slate-400">
              {Math.round(percent)}%
            </span>
          )}
        </div>
      )}
      <div className={cn(
        'w-full rounded-full bg-surface-800 overflow-hidden',
        heights[size]
      )}>
        <motion.div
          className={cn('h-full rounded-full', colors[color])}
          initial={animated ? { width: 0 } : { width: `${percent}%` }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}