// src/pages/History/components/HistoryFilters.jsx
import { Search, X } from 'lucide-react'
import { cn } from '../../../lib/cn'

const STATUS_OPTS = [
  { value: 'all',       label: 'All Status'  },
  { value: 'committed', label: 'Committed'   },
  { value: 'pending',   label: 'Pending'     },
  { value: 'rejected',  label: 'Rejected'    },
]

const SEVERITY_OPTS = [
  { value: 'all',      label: 'All Severity' },
  { value: 'critical', label: 'Critical'     },
  { value: 'high',     label: 'High'         },
  { value: 'medium',   label: 'Medium'       },
  { value: 'low',      label: 'Low'          },
]

export default function HistoryFilters({ filters, onChange }) {
  function set(key, value) {
    onChange({ ...filters, [key]: value })
  }

  const hasActiveFilters =
    filters.status   !== 'all' ||
    filters.severity !== 'all' ||
    filters.search   !== ''

  function clearAll() {
    onChange({ status: 'all', severity: 'all', search: '' })
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3">

      {/* Search */}
      <div className="relative flex-1 max-w-sm">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          type="text"
          placeholder="Search bugs or files..."
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          className={cn(
            'w-full pl-9 pr-4 py-2.5 rounded-xl text-sm',
            'bg-surface-900 border border-border-dark',
            'text-slate-200 placeholder:text-slate-600',
            'focus:outline-none focus:ring-1 focus:ring-primary-500/50',
            'focus:border-primary-500/30',
            'transition-all duration-150'
          )}
        />
      </div>

      {/* Status filter */}
      <select
        value={filters.status}
        onChange={(e) => set('status', e.target.value)}
        className={cn(
          'px-3 py-2.5 rounded-xl text-sm',
          'bg-surface-900 border border-border-dark',
          'text-slate-400',
          'focus:outline-none focus:ring-1 focus:ring-primary-500/50',
          'transition-all duration-150'
        )}
      >
        {STATUS_OPTS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      {/* Severity filter */}
      <select
        value={filters.severity}
        onChange={(e) => set('severity', e.target.value)}
        className={cn(
          'px-3 py-2.5 rounded-xl text-sm',
          'bg-surface-900 border border-border-dark',
          'text-slate-400',
          'focus:outline-none focus:ring-1 focus:ring-primary-500/50',
          'transition-all duration-150'
        )}
      >
        {SEVERITY_OPTS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      {/* Clear all */}
      {hasActiveFilters && (
        <button
          onClick={clearAll}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2.5 rounded-xl',
            'text-sm text-slate-400 hover:text-red-400',
            'bg-surface-900 border border-border-dark',
            'hover:border-red-500/30',
            'transition-all duration-150'
          )}
        >
          <X size={14} />
          Clear
        </button>
      )}

    </div>
  )
}