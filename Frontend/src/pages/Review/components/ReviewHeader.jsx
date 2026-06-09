// src/pages/Review/components/ReviewHeader.jsx
import { motion } from 'framer-motion'
import {
  Globe,
  Clock,
  ExternalLink,
  HeartPulse,
  Bug,
  ShieldAlert,
} from 'lucide-react'

import { useScanStore } from '../../../store/scanStore'
import { timeAgo }      from '../../../lib/formatters'
import { cn }           from '../../../lib/cn'

// Health score ka color aur label
function getHealth(score) {
  if (score >= 80) return { color: 'text-green-400', bg: 'bg-green-500/10', label: 'Healthy'  }
  if (score >= 60) return { color: 'text-yellow-400',bg: 'bg-yellow-500/10',label: 'Fair'     }
  return               { color: 'text-red-400',    bg: 'bg-red-500/10',   label: 'Critical' }
}

export default function ReviewHeader({ scan }) {
  const repoUrl = useScanStore((s) => s.repoUrl)

  if (!scan) return null

  const health    = getHealth(scan.health_score)
  const repoName  = scan.repo_url?.split('/').filter(Boolean).slice(-2).join('/')

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1,  y: 0  }}
      transition={{ duration: 0.3 }}
      className="bg-surface-900 border border-border-dark rounded-xl p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center
                      justify-between gap-4">

        {/* Left: Repo info */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface-800
                          border border-border-dark
                          flex items-center justify-center shrink-0">
            <Globe size={18} className="text-slate-400" />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-base font-bold text-slate-100 font-mono">
                {repoName || scan.repo_name}
              </h1>
              <a
                href={scan.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 hover:text-primary-400
                           transition-colors"
              >
                <ExternalLink size={13} />
              </a>
            </div>

            <div className="flex items-center gap-3 text-2xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock size={10} />
                {timeAgo(scan.scanned_at)}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-surface-800
                               border border-border-dark font-mono">
                {scan.language}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Stats chips */}
        <div className="flex items-center gap-3 flex-wrap">

          {/* Health score */}
          <div className={cn(
            'flex items-center gap-1.5 px-3 py-2 rounded-xl',
            health.bg
          )}>
            <HeartPulse size={14} className={health.color} />
            <span className={cn('text-sm font-bold font-mono', health.color)}>
              {scan.health_score}%
            </span>
            <span className={cn('text-xs', health.color)}>
              {health.label}
            </span>
          </div>

          {/* Total bugs */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl
                          bg-surface-800 border border-border-dark">
            <Bug size={14} className="text-slate-400" />
            <span className="text-sm font-bold text-slate-200">
              {scan.total_bugs}
            </span>
            <span className="text-xs text-slate-500">bugs</span>
          </div>

          {/* Critical count */}
          {scan.critical > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl
                            bg-red-500/10 border border-red-500/20">
              <ShieldAlert size={14} className="text-red-400" />
              <span className="text-sm font-bold text-red-400">
                {scan.critical}
              </span>
              <span className="text-xs text-red-400/70">critical</span>
            </div>
          )}

        </div>
      </div>
    </motion.div>
  )
}