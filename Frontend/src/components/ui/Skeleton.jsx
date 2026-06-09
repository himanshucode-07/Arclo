import { cn } from '../../lib/cn'

// Single skeleton line
export default function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-md shimmer',
        'bg-surface-800',
        className
      )}
      {...props}
    />
  )
}

// ─── PRE-BUILT SKELETON PATTERNS ─────────────────────────────

// Bug card skeleton — ReviewPage loading state
export function BugCardSkeleton() {
  return (
    <div className="bg-surface-900 border border-border-dark
                    rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <div className="space-y-1.5">
            <Skeleton className="w-48 h-3.5" />
            <Skeleton className="w-32 h-3" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="w-16 h-6 rounded-full" />
          <Skeleton className="w-20 h-6 rounded-full" />
        </div>
      </div>
    </div>
  )
}

// Stat card skeleton — Dashboard
export function StatCardSkeleton() {
  return (
    <div className="bg-surface-900 border border-border-dark
                    rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="w-24 h-3.5" />
        <Skeleton className="w-8 h-8 rounded-lg" />
      </div>
      <Skeleton className="w-16 h-8" />
      <Skeleton className="w-32 h-3" />
    </div>
  )
}

// Table row skeleton — History page
export function TableRowSkeleton({ rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 px-5 py-3.5
                     border-b border-border-dark last:border-0"
        >
          <Skeleton className="w-4 h-4 rounded" />
          <Skeleton className="flex-1 h-3.5 max-w-xs" />
          <Skeleton className="w-20 h-6 rounded-full" />
          <Skeleton className="w-24 h-3.5" />
          <Skeleton className="w-16 h-3.5" />
        </div>
      ))}
    </>
  )
}

// Chart skeleton — Analytics
export function ChartSkeleton({ height = 200 }) {
  return (
    <div
      className="shimmer rounded-xl bg-surface-800 w-full"
      style={{ height }}
    />
  )
}