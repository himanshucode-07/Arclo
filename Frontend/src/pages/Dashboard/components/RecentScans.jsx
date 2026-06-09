// src/pages/Dashboard/components/RecentScans.jsx
import { useNavigate } from 'react-router-dom'
import { motion }      from 'framer-motion'
import {
  Clock,
  ChevronRight,
  AlertOctagon,
  ExternalLink,
} from 'lucide-react'

import SeverityBadge      from '../../../components/data/SeverityBadge'
import { useScanStore }   from '../../../store/scanStore'
import { MOCK_RECENT_SCANS } from '../../../mock/mockData'
import { timeAgo }        from '../../../lib/formatters'
import { cn }             from '../../../lib/cn'

// Health score color
function healthColor(score) {
  if (score >= 80) return 'text-green-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-red-400'
}

// Health label
function healthLabel(score) {
  if (score >= 80) return 'Healthy'
  if (score >= 60) return 'Fair'
  return 'Critical'
}

// ─── SINGLE SCAN ROW ──────────────────────────────────────────
function ScanRow({ scan, index, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1,  x: 0  }}
      transition={{ duration: 0.25, delay: index * 0.06 }}
      onClick={onClick}
      className={cn(
        'flex items-center gap-4 px-5 py-4',
        'border-b border-border-dark last:border-0',
        'hover:bg-surface-800/50 cursor-pointer',
        'transition-colors duration-150 group'
      )}
    >
      {/* Repo name + language */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-sm font-medium text-slate-200 truncate">
            {scan.repo_name}
          </p>
          <span className="text-2xs px-1.5 py-0.5 rounded
                           bg-surface-800 text-slate-500
                           border border-border-dark shrink-0">
            {scan.language}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-2xs text-slate-500">
          <Clock size={10} />
          {timeAgo(scan.scanned_at)}
        </div>
      </div>

      {/* Bug count breakdown */}
      <div className="hidden sm:flex items-center gap-2">
        {scan.critical > 0 && (
          <span className="flex items-center gap-1 text-2xs
                           text-red-400 font-medium">
            <AlertOctagon size={10} />
            {scan.critical}
          </span>
        )}
        <span className="text-2xs text-slate-500">
          {scan.total_bugs} bugs
        </span>
      </div>

      {/* Health score */}
      <div className="text-right shrink-0">
        <p className={cn(
          'text-sm font-bold font-mono',
          healthColor(scan.health_score)
        )}>
          {scan.health_score}%
        </p>
        <p className="text-2xs text-slate-600">
          {healthLabel(scan.health_score)}
        </p>
      </div>

      {/* Arrow */}
      <ChevronRight
        size={15}
        className="text-slate-600 group-hover:text-slate-400
                   transition-colors shrink-0"
      />
    </motion.div>
  )
}

// ─── RECENT SCANS LIST ────────────────────────────────────────
export default function RecentScans() {
  const navigate     = useNavigate()
  const setRepoUrl   = useScanStore((s) => s.setRepoUrl)
  const startScan    = useScanStore((s) => s.startScan)

  function openScan(scan) {
    // Store mein set karo
    setRepoUrl(scan.repo_url)
    startScan(scan.id, scan.repo_id)
    navigate(`/review/${scan.repo_id}`)
  }

  return (
    <div className="bg-surface-900 border border-border-dark rounded-xl overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4
                      border-b border-border-dark">
        <h3 className="text-sm font-semibold text-slate-200">
          Recent Scans
        </h3>
        <button className="flex items-center gap-1 text-xs text-slate-500
                           hover:text-primary-400 transition-colors">
          View all
          <ExternalLink size={11} />
        </button>
      </div>

      {/* List */}
      <div>
        {MOCK_RECENT_SCANS.length === 0 ? (
          <div className="py-12 text-center text-slate-600 text-sm">
            No scans yet. Paste a repo URL above to get started.
          </div>
        ) : (
          MOCK_RECENT_SCANS.map((scan, i) => (
            <ScanRow
              key={scan.id}
              scan={scan}
              index={i}
              onClick={() => openScan(scan)}
            />
          ))
        )}
      </div>

    </div>
  )
}