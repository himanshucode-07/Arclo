// src/pages/Dashboard/components/ActivityTimeline.jsx
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  ScanLine,
  GitCommit,
  AlertTriangle,
} from 'lucide-react'
import { timeAgo } from '../../../lib/formatters'
import { cn }      from '../../../lib/cn'

const MOCK_ACTIVITY = [
  {
    id:   1,
    type: 'fix_committed',
    text: 'SQL Injection fix committed',
    repo: 'ecommerce-api',
    time: '2024-01-15T11:00:00Z',
    icon: GitCommit,
    color:'text-green-400 bg-green-500/10',
  },
  {
    id:   2,
    type: 'scan_complete',
    text: 'Scan completed — 14 bugs found',
    repo: 'ecommerce-api',
    time: '2024-01-15T10:30:00Z',
    icon: ScanLine,
    color:'text-blue-400 bg-blue-500/10',
  },
  {
    id:   3,
    type: 'critical_found',
    text: 'Critical security issue detected',
    repo: 'ml-pipeline',
    time: '2024-01-13T14:45:00Z',
    icon: AlertTriangle,
    color:'text-red-400 bg-red-500/10',
  },
  {
    id:   4,
    type: 'fix_committed',
    text: 'JWT secret fix committed',
    repo: 'ecommerce-api',
    time: '2024-01-15T11:05:00Z',
    icon: ShieldCheck,
    color:'text-green-400 bg-green-500/10',
  },
]

export default function ActivityTimeline() {
  return (
    <div className="bg-surface-900 border border-border-dark rounded-xl overflow-hidden">

      {/* Header */}
      <div className="px-5 py-4 border-b border-border-dark">
        <h3 className="text-sm font-semibold text-slate-200">
          Recent Activity
        </h3>
      </div>

      {/* Timeline */}
      <div className="p-4 space-y-1">
        {MOCK_ACTIVITY.map((item, i) => {
          const Icon = item.icon
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 8  }}
              animate={{ opacity: 1, x: 0  }}
              transition={{ duration: 0.25, delay: i * 0.07 }}
              className="flex items-start gap-3 p-3 rounded-lg
                         hover:bg-surface-800/50 transition-colors group"
            >
              {/* Icon */}
              <div className={cn(
                'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                item.color
              )}>
                <Icon size={13} />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-300 leading-snug">
                  {item.text}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-2xs text-slate-600 font-mono">
                    {item.repo}
                  </span>
                  <span className="text-slate-700">·</span>
                  <span className="text-2xs text-slate-600">
                    {timeAgo(item.time)}
                  </span>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

    </div>
  )
}