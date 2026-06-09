// src/pages/History/components/PatternInsights.jsx
import { motion } from 'framer-motion'
import { TrendingUp, RefreshCw } from 'lucide-react'
import { cn } from '../../../lib/cn'

// Mock pattern data
const MOCK_PATTERNS = [
  {
    id:          'pat_001',
    bug_type:    'SQL Injection',
    category:    'security',
    occurrences: 4,
    first_seen:  '2024-01-10',
    last_seen:   '2024-01-15',
    trend:       'recurring',
  },
  {
    id:          'pat_002',
    bug_type:    'N+1 Query',
    category:    'performance',
    occurrences: 3,
    first_seen:  '2024-01-08',
    last_seen:   '2024-01-14',
    trend:       'recurring',
  },
  {
    id:          'pat_003',
    bug_type:    'Hardcoded Secrets',
    category:    'security',
    occurrences: 2,
    first_seen:  '2024-01-12',
    last_seen:   '2024-01-15',
    trend:       'new',
  },
  {
    id:          'pat_004',
    bug_type:    'Missing Error Handling',
    category:    'maintainability',
    occurrences: 5,
    first_seen:  '2024-01-05',
    last_seen:   '2024-01-13',
    trend:       'recurring',
  },
]

const CATEGORY_COLORS = {
  security:        'text-orange-400 bg-orange-500/10',
  performance:     'text-blue-400 bg-blue-500/10',
  maintainability: 'text-green-400 bg-green-500/10',
  logic:           'text-red-400 bg-red-500/10',
}

const MAX_OCCURRENCES = Math.max(...MOCK_PATTERNS.map((p) => p.occurrences))

export default function PatternInsights() {
  return (
    <div className="bg-surface-900 border border-border-dark rounded-xl overflow-hidden">

      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 py-4
                      border-b border-border-dark">
        <div className="w-8 h-8 rounded-lg bg-primary-500/10
                        flex items-center justify-center">
          <TrendingUp size={15} className="text-primary-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200">
            Recurring Patterns
          </h3>
          <p className="text-2xs text-slate-500">
            Bug types that appear repeatedly in your codebase
          </p>
        </div>
      </div>

      {/* Patterns list */}
      <div className="p-4 space-y-3">
        {MOCK_PATTERNS.map((pattern, i) => {
          const barWidth = (pattern.occurrences / MAX_OCCURRENCES) * 100
          const colorClass = CATEGORY_COLORS[pattern.category]
            || 'text-slate-400 bg-surface-800'

          return (
            <motion.div
              key={pattern.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1,  x: 0  }}
              transition={{ duration: 0.25, delay: i * 0.07 }}
              className="space-y-2"
            >
              {/* Pattern header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'text-2xs font-medium px-2 py-0.5 rounded-full',
                    colorClass
                  )}>
                    {pattern.category}
                  </span>
                  <span className="text-sm text-slate-300 font-medium">
                    {pattern.bug_type}
                  </span>
                  {pattern.trend === 'recurring' && (
                    <RefreshCw size={11} className="text-yellow-500" />
                  )}
                </div>
                <span className="text-xs font-bold font-mono text-slate-400">
                  ×{pattern.occurrences}
                </span>
              </div>

              {/* Occurrence bar */}
              <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidth}%` }}
                  transition={{ duration: 0.6, delay: i * 0.07 + 0.2 }}
                  className={cn(
                    'h-full rounded-full',
                    pattern.category === 'security'        && 'bg-orange-500',
                    pattern.category === 'performance'     && 'bg-blue-500',
                    pattern.category === 'maintainability' && 'bg-green-500',
                    pattern.category === 'logic'           && 'bg-red-500',
                  )}
                />
              </div>

            </motion.div>
          )
        })}
      </div>

    </div>
  )
}