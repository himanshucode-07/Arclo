import { cn } from '../../lib/cn'

// Score ke hisaab se color
function getScoreColor(score) {
  if (score >= 85) return {
    bar:  'bg-green-500',
    text: 'text-green-400',
    glow: 'shadow-[0_0_8px_rgba(34,197,94,0.4)]',
  }
  if (score >= 60) return {
    bar:  'bg-yellow-500',
    text: 'text-yellow-400',
    glow: 'shadow-[0_0_8px_rgba(234,179,8,0.4)]',
  }
  return {
    bar:  'bg-red-500',
    text: 'text-red-400',
    glow: 'shadow-[0_0_8px_rgba(239,68,68,0.4)]',
  }
}

// Score se label
function getScoreLabel(score) {
  if (score >= 85) return 'High confidence'
  if (score >= 60) return 'Medium confidence'
  return 'Low confidence'
}

export default function ConfidenceGauge({
  score,
  showLabel = true,
  showPercent = true,
  size = 'md', // 'sm' | 'md' | 'lg'
  className,
}) {
  const colors = getScoreColor(score)

  const trackHeight = { sm: 'h-1', md: 'h-1.5', lg: 'h-2' }

  return (
    <div className={cn('space-y-1.5', className)}>

      {/* Label row */}
      {(showLabel || showPercent) && (
        <div className="flex items-center justify-between">
          {showLabel && (
            <span className={cn('text-xs font-medium', colors.text)}>
              {getScoreLabel(score)}
            </span>
          )}
          {showPercent && (
            <span className={cn('text-xs font-bold font-mono', colors.text)}>
              {score}%
            </span>
          )}
        </div>
      )}

      {/* Progress track */}
      <div className={cn(
        'w-full rounded-full bg-surface-800 overflow-hidden',
        trackHeight[size]
      )}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500',
            colors.bar,
            colors.glow
          )}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>

    </div>
  )
}