import { cn } from '../../lib/cn'

const variants = {
  default:  'bg-surface-800 text-slate-400 border-border-dark',
  primary:  'bg-primary-500/15 text-primary-400 border-primary-500/20',
  accent:   'bg-accent-500/15 text-accent-400 border-accent-500/20',
  success:  'bg-green-500/15 text-green-400 border-green-500/20',
  warning:  'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
  danger:   'bg-red-500/15 text-red-400 border-red-500/20',
  orange:   'bg-orange-500/15 text-orange-400 border-orange-500/20',
}

const sizes = {
  sm: 'px-1.5 py-0.5 text-2xs',
  md: 'px-2   py-1   text-xs',
  lg: 'px-2.5 py-1   text-sm',
}

export default function Badge({
  children,
  variant = 'default',
  size    = 'md',
  dot     = false,
  className,
}) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5',
      'font-medium rounded-full border',
      'whitespace-nowrap',
      variants[variant],
      sizes[size],
      className
    )}>
      {/* Optional dot indicator */}
      {dot && (
        <span className={cn(
          'w-1.5 h-1.5 rounded-full shrink-0',
          variant === 'success' && 'bg-green-400',
          variant === 'danger'  && 'bg-red-400',
          variant === 'warning' && 'bg-yellow-400',
          variant === 'primary' && 'bg-primary-400',
          variant === 'default' && 'bg-slate-500',
        )} />
      )}
      {children}
    </span>
  )
}