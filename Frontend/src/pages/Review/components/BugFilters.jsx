// src/pages/Review/components/BugFilters.jsx
import { cn } from '../../../lib/cn'

const SEVERITY_OPTIONS = [
  { value: 'all',      label: 'All' },
  { value: 'critical', label: 'Critical' },
  { value: 'high',     label: 'High' },
  { value: 'medium',   label: 'Medium' },
  { value: 'low',      label: 'Low' },
]

const STATUS_OPTIONS = [
  { value: 'all',              label: 'All Status' },
  { value: 'auto_committed',   label: 'Auto Fixed' },
  { value: 'pending_approval', label: 'Pending'    },
  { value: 'analysis_only',    label: 'Analysis'   },
]

export default function BugFilters({
  severity,  onSeverityChange,
  status,    onStatusChange,
  total,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center
                    justify-between gap-3">

      {/* Count */}
      <p className="text-sm text-slate-400">
        <span className="font-bold text-slate-200 font-mono">{total}</span>
        {' '}issues found
      </p>

      {/* Filter chips */}
      <div className="flex items-center gap-2 flex-wrap">

        {/* Severity filter */}
        <div className="flex items-center gap-1 bg-surface-900
                        border border-border-dark rounded-xl p-1">
          {SEVERITY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onSeverityChange(opt.value)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium',
                'transition-all duration-150',
                severity === opt.value
                  ? 'bg-primary-500/20 text-primary-400'
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="px-3 py-2 rounded-xl text-xs font-medium
                     bg-surface-900 border border-border-dark
                     text-slate-400
                     focus:outline-none focus:ring-1
                     focus:ring-primary-500/50"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

      </div>
    </div>
  )
}