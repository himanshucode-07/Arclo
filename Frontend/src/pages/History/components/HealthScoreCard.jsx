// src/pages/History/components/HealthScoreCard.jsx
import { motion } from 'framer-motion'
import { HeartPulse, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '../../../lib/cn'

// Circular progress SVG
function CircularScore({ score }) {
  const radius      = 52
  const stroke      = 7
  const normalRadius = radius - stroke / 2
  const circumference = 2 * Math.PI * normalRadius
  const offset      = circumference - (score / 100) * circumference

  const color =
    score >= 80 ? '#22c55e' :
    score >= 60 ? '#eab308' :
    '#ef4444'

  return (
    <div className="relative w-32 h-32 flex items-center justify-center">
      <svg
        width="128"
        height="128"
        className="-rotate-90"
      >
        {/* Track */}
        <circle
          cx="64" cy="64"
          r={normalRadius}
          fill="none"
          stroke="#1e293b"
          strokeWidth={stroke}
        />
        {/* Progress */}
        <motion.circle
          cx="64" cy="64"
          r={normalRadius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
          style={{
            filter: `drop-shadow(0 0 6px ${color}60)`,
          }}
        />
      </svg>

      {/* Score text in center */}
      <div className="absolute inset-0 flex flex-col
                      items-center justify-center">
        <span className={cn(
          'text-2xl font-bold font-mono',
          score >= 80 ? 'text-green-400' :
          score >= 60 ? 'text-yellow-400' :
          'text-red-400'
        )}>
          {score}
        </span>
        <span className="text-2xs text-slate-500">/ 100</span>
      </div>
    </div>
  )
}

export default function HealthScoreCard({ score = 62 }) {
  // Mock trend — real mein backend se aayega
  const previousScore = 55
  const diff          = score - previousScore
  const improved      = diff > 0
  const same          = diff === 0

  const label =
    score >= 80 ? 'Healthy'  :
    score >= 60 ? 'Fair'     :
    'Needs Attention'

  return (
    <div className="bg-surface-900 border border-border-dark
                    rounded-xl p-5">

      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <HeartPulse size={16} className="text-primary-400" />
        <h3 className="text-sm font-semibold text-slate-200">
          Repository Health
        </h3>
      </div>

      {/* Score */}
      <div className="flex items-center gap-6">
        <CircularScore score={score} />

        <div className="space-y-3">
          {/* Label */}
          <div>
            <p className={cn(
              'text-lg font-bold',
              score >= 80 ? 'text-green-400' :
              score >= 60 ? 'text-yellow-400' :
              'text-red-400'
            )}>
              {label}
            </p>
            <p className="text-xs text-slate-500">
              Overall code quality score
            </p>
          </div>

          {/* Trend vs last scan */}
          <div className="flex items-center gap-2 px-3 py-2
                          rounded-xl bg-surface-800 border border-border-dark">
            {same ? (
              <>
                <Minus size={13} className="text-slate-500" />
                <span className="text-xs text-slate-400">
                  No change from last scan
                </span>
              </>
            ) : improved ? (
              <>
                <TrendingUp size={13} className="text-green-400" />
                <span className="text-xs text-green-400 font-medium">
                  +{diff} points since last scan
                </span>
              </>
            ) : (
              <>
                <TrendingDown size={13} className="text-red-400" />
                <span className="text-xs text-red-400 font-medium">
                  {diff} points since last scan
                </span>
              </>
            )}
          </div>

          {/* Breakdown */}
          <div className="space-y-1.5">
            {[
              { label: 'Security',    value: 45, color: 'bg-orange-500' },
              { label: 'Performance', value: 70, color: 'bg-blue-500'   },
              { label: 'Quality',     value: 80, color: 'bg-green-500'  },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="text-2xs text-slate-500 w-20 shrink-0">
                  {label}
                </span>
                <div className="flex-1 h-1 bg-surface-800 rounded-full overflow-hidden">
                  <motion.div
                    className={cn('h-full rounded-full', color)}
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  />
                </div>
                <span className="text-2xs font-mono text-slate-500 w-6 text-right">
                  {value}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>

    </div>
  )
}