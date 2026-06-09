import { cn } from '../../lib/cn'

// ─── CARD ROOT ────────────────────────────────────────────────
function Card({ children, className, hover = false, onClick, ...props }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-surface-900 border border-border-dark rounded-xl',
        'transition-all duration-200',
        hover && 'hover:border-border-secondary hover:shadow-card-hover cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// ─── CARD HEADER ─────────────────────────────────────────────
function CardHeader({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'flex items-center justify-between',
        'px-5 py-4 border-b border-border-dark',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// ─── CARD TITLE ──────────────────────────────────────────────
function CardTitle({ children, className, ...props }) {
  return (
    <h3
      className={cn(
        'text-sm font-semibold text-slate-200',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  )
}

// ─── CARD CONTENT ────────────────────────────────────────────
function CardContent({ children, className, ...props }) {
  return (
    <div className={cn('px-5 py-4', className)} {...props}>
      {children}
    </div>
  )
}

// ─── CARD FOOTER ─────────────────────────────────────────────
function CardFooter({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'px-5 py-3 border-t border-border-dark',
        'flex items-center justify-between',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// Named exports — import { Card, CardHeader } from './Card'
Card.Header  = CardHeader
Card.Title   = CardTitle
Card.Content = CardContent
Card.Footer  = CardFooter

export default Card