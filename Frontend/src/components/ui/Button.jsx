import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'

// ─── VARIANTS CONFIG ──────────────────────────────────────────
const variants = {
  primary:  `bg-primary-500 hover:bg-primary-600 text-white
             shadow-glow-sm hover:shadow-glow border border-primary-500/50`,

  secondary:`bg-surface-800 hover:bg-surface-700 text-slate-200
             border border-border-dark hover:border-border-secondary`,

  ghost:    `bg-transparent hover:bg-surface-800 text-slate-400
             hover:text-slate-200 border border-transparent`,

  danger:   `bg-red-500/10 hover:bg-red-500/20 text-red-400
             border border-red-500/20 hover:border-red-500/40`,

  success:  `bg-green-500/10 hover:bg-green-500/20 text-green-400
             border border-green-500/20 hover:border-green-500/40`,
}

const sizes = {
  xs: 'px-2.5 py-1 text-xs rounded-md gap-1.5',
  sm: 'px-3   py-1.5 text-sm rounded-lg gap-2',
  md: 'px-4   py-2.5 text-sm rounded-lg gap-2',
  lg: 'px-5   py-3   text-base rounded-xl gap-2.5',
}

const Button = forwardRef(function Button(
  {
    children,
    variant  = 'primary',
    size     = 'md',
    loading  = false,
    disabled = false,
    iconLeft,
    iconRight,
    fullWidth = false,
    className,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading

  return (
    <button
      ref={ref}
      disabled={isDisabled}
      className={cn(
        // Base
        'inline-flex items-center justify-center font-medium',
        'transition-all duration-150 cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-primary-500 focus-visible:ring-offset-2',
        'focus-visible:ring-offset-surface-950',
        'select-none',

        // Variant
        variants[variant],

        // Size
        sizes[size],

        // States
        isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        fullWidth  && 'w-full',

        className
      )}
      {...props}
    >
      {/* Left icon ya loading spinner */}
      {loading
        ? <Loader2 size={14} className="animate-spin shrink-0" />
        : iconLeft && <span className="shrink-0">{iconLeft}</span>
      }

      {children}

      {/* Right icon */}
      {!loading && iconRight && (
        <span className="shrink-0">{iconRight}</span>
      )}
    </button>
  )
})

export default Button