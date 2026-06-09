// src/pages/History/components/FixTable.jsx
import { useState } from 'react'
import { motion }   from 'framer-motion'
import {
  ExternalLink,
  ChevronUp,
  ChevronDown,
  GitCommit,
  Clock,
  CheckCircle2,
  XCircle,
  Minus,
} from 'lucide-react'

import SeverityBadge from '../../../components/data/SeverityBadge'
import CategoryIcon  from '../../../components/data/CategoryIcon'
import { MOCK_HISTORY } from '../../../mock/mockData'
import { formatDate, truncatePath } from '../../../lib/formatters'
import { cn } from '../../../lib/cn'

// Test result icon
function TestResult({ passed }) {
  if (passed === null || passed === undefined) {
    return <Minus size={14} className="text-slate-600" />
  }
  if (passed) {
    return <CheckCircle2 size={14} className="text-green-400" />
  }
  return <XCircle size={14} className="text-red-400" />
}

// Fix status pill
function StatusPill({ status }) {
  const config = {
    committed: {
      label: 'Committed',
      class: 'bg-green-500/10 text-green-400 border-green-500/20',
      icon:  GitCommit,
    },
    pending: {
      label: 'Pending',
      class: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      icon:  Clock,
    },
    rejected: {
      label: 'Rejected',
      class: 'bg-red-500/10 text-red-400 border-red-500/20',
      icon:  XCircle,
    },
  }

  const c    = config[status] || config.pending
  const Icon = c.icon

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5',
      'px-2.5 py-1 rounded-full border',
      'text-xs font-medium whitespace-nowrap',
      c.class
    )}>
      <Icon size={11} />
      {c.label}
    </span>
  )
}

// ─── SORT HEADER CELL ────────────────────────────────────────
function SortHeader({ label, sortKey, currentSort, onSort }) {
  const isActive = currentSort.key === sortKey
  const isAsc    = currentSort.dir === 'asc'

  return (
    <th
      onClick={() => onSort(sortKey)}
      className={cn(
        'px-4 py-3 text-left text-2xs font-semibold uppercase tracking-wide',
        'cursor-pointer select-none transition-colors duration-150',
        isActive
          ? 'text-primary-400'
          : 'text-slate-500 hover:text-slate-300'
      )}
    >
      <div className="flex items-center gap-1.5">
        {label}
        <span className="flex flex-col gap-0.5">
          <ChevronUp
            size={10}
            className={cn(
              isActive && isAsc ? 'text-primary-400' : 'text-slate-700'
            )}
          />
          <ChevronDown
            size={10}
            className={cn(
              isActive && !isAsc ? 'text-primary-400' : 'text-slate-700'
            )}
          />
        </span>
      </div>
    </th>
  )
}

// ─── FIX TABLE ───────────────────────────────────────────────
export default function FixTable({ filters }) {
  const [sort, setSort] = useState({ key: 'committed_at', dir: 'desc' })

  function handleSort(key) {
    setSort((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc',
    }))
  }

  // Filter + sort
  const data = [...MOCK_HISTORY]
    .filter((row) => {
      if (filters.status !== 'all' && row.status !== filters.status)
        return false
      if (filters.severity !== 'all' && row.severity !== filters.severity)
        return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        return (
          row.bug_title.toLowerCase().includes(q) ||
          row.file_path.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      const dir = sort.dir === 'asc' ? 1 : -1
      if (sort.key === 'committed_at') {
        const da = a.committed_at ? new Date(a.committed_at) : 0
        const db = b.committed_at ? new Date(b.committed_at) : 0
        return (da - db) * dir
      }
      if (sort.key === 'severity') {
        const order = { critical: 0, high: 1, medium: 2, low: 3 }
        return ((order[a.severity] ?? 9) - (order[b.severity] ?? 9)) * dir
      }
      return String(a[sort.key]).localeCompare(String(b[sort.key])) * dir
    })

  if (data.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500 text-sm">
        No fixes match the current filters.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border-dark">
      <table className="w-full min-w-[700px]">

        {/* Head */}
        <thead className="bg-surface-800/60 border-b border-border-dark">
          <tr>
            <SortHeader
              label="Bug"
              sortKey="bug_title"
              currentSort={sort}
              onSort={handleSort}
            />
            <SortHeader
              label="Severity"
              sortKey="severity"
              currentSort={sort}
              onSort={handleSort}
            />
            <th className="px-4 py-3 text-left text-2xs font-semibold
                           uppercase tracking-wide text-slate-500">
              Category
            </th>
            <th className="px-4 py-3 text-left text-2xs font-semibold
                           uppercase tracking-wide text-slate-500">
              File
            </th>
            <SortHeader
              label="Status"
              sortKey="status"
              currentSort={sort}
              onSort={handleSort}
            />
            <th className="px-4 py-3 text-left text-2xs font-semibold
                           uppercase tracking-wide text-slate-500">
              Test
            </th>
            <SortHeader
              label="Date"
              sortKey="committed_at"
              currentSort={sort}
              onSort={handleSort}
            />
            <th className="px-4 py-3 text-left text-2xs font-semibold
                           uppercase tracking-wide text-slate-500">
              Commit
            </th>
          </tr>
        </thead>

        {/* Body */}
        <tbody className="divide-y divide-border-dark">
          {data.map((row, i) => (
            <motion.tr
              key={row.fix_id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1,  y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.04 }}
              className="hover:bg-surface-800/40 transition-colors duration-150"
            >
              {/* Bug title */}
              <td className="px-4 py-3.5 max-w-[200px]">
                <p className="text-sm text-slate-200 font-medium
                               truncate">
                  {row.bug_title}
                </p>
              </td>

              {/* Severity */}
              <td className="px-4 py-3.5">
                <SeverityBadge severity={row.severity} size="sm" />
              </td>

              {/* Category */}
              <td className="px-4 py-3.5">
                <CategoryIcon
                  category={row.category}
                  showLabel
                  size="sm"
                />
              </td>

              {/* File path */}
              <td className="px-4 py-3.5">
                <span className="text-xs font-mono text-slate-400">
                  {truncatePath(row.file_path)}
                </span>
              </td>

              {/* Status */}
              <td className="px-4 py-3.5">
                <StatusPill status={row.status} />
              </td>

              {/* Test result */}
              <td className="px-4 py-3.5">
                <div className="flex items-center justify-center">
                  <TestResult passed={row.test_passed} />
                </div>
              </td>

              {/* Date */}
              <td className="px-4 py-3.5">
                <span className="text-xs text-slate-500">
                  {row.committed_at
                    ? formatDate(row.committed_at)
                    : <span className="text-slate-700">—</span>
                  }
                </span>
              </td>

              {/* Commit link */}
              <td className="px-4 py-3.5">
                {row.commit_url ? (
                  <a
                    href={row.commit_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5
                               text-xs text-primary-400
                               hover:text-primary-300
                               transition-colors font-mono"
                  >
                    <GitCommit size={12} />
                    {row.commit_url.split('/').pop().slice(0, 7)}
                    <ExternalLink size={10} />
                  </a>
                ) : (
                  <span className="text-slate-700 text-xs">—</span>
                )}
              </td>

            </motion.tr>
          ))}
        </tbody>

      </table>
    </div>
  )
}