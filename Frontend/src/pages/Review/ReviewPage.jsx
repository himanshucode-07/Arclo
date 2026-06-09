// src/pages/Review/ReviewPage.jsx
import { useState, useMemo } from 'react'
import { useParams }    from 'react-router-dom'
import { motion }       from 'framer-motion'
import { Bug, ShieldAlert, Zap, Wrench } from 'lucide-react'

import ScanProgressTracker from './components/ScanProgressTracker'
import ReviewHeader        from './components/ReviewHeader'
import BugCard             from './components/BugCard'
import BugFilters          from './components/BugFilters'
import EmptyState          from '../../components/feedback/EmptyState'
import { StatCardSkeleton, BugCardSkeleton } from '../../components/ui/Skeleton'

import { useScanStore }  from '../../store/scanStore'
import { MOCK_BUGS, MOCK_RECENT_SCANS } from '../../mock/mockData'
import { severityOrder } from '../../lib/formatters'

// Summary sidebar — bug category breakdown
function SummaryPanel({ bugs }) {
  const counts = useMemo(() => {
    return bugs.reduce((acc, bug) => {
      acc[bug.category] = (acc[bug.category] || 0) + 1
      return acc
    }, {})
  }, [bugs])

  const severityCounts = useMemo(() => ({
    critical: bugs.filter((b) => b.severity === 'critical').length,
    high:     bugs.filter((b) => b.severity === 'high').length,
    medium:   bugs.filter((b) => b.severity === 'medium').length,
    low:      bugs.filter((b) => b.severity === 'low').length,
  }), [bugs])

  const SEVERITY_ROWS = [
    { key: 'critical', label: 'Critical', color: 'bg-red-500',    text: 'text-red-400'    },
    { key: 'high',     label: 'High',     color: 'bg-orange-500', text: 'text-orange-400' },
    { key: 'medium',   label: 'Medium',   color: 'bg-yellow-500', text: 'text-yellow-400' },
    { key: 'low',      label: 'Low',      color: 'bg-green-500',  text: 'text-green-400'  },
  ]

  return (
    <div className="space-y-4">

      {/* Severity breakdown */}
      <div className="bg-surface-900 border border-border-dark rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-4">
          Severity Breakdown
        </h3>
        <div className="space-y-3">
          {SEVERITY_ROWS.map(({ key, label, color, text }) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-slate-500 w-14 shrink-0">
                {label}
              </span>
              <div className="flex-1 h-1.5 bg-surface-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${color}`}
                  style={{
                    width: bugs.length > 0
                      ? `${(severityCounts[key] / bugs.length) * 100}%`
                      : '0%'
                  }}
                />
              </div>
              <span className={`text-xs font-bold font-mono w-4 text-right ${text}`}>
                {severityCounts[key]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Category breakdown */}
      <div className="bg-surface-900 border border-border-dark rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-4">
          By Category
        </h3>
        <div className="space-y-2.5">
          {Object.entries(counts).map(([cat, count]) => (
            <div key={cat}
              className="flex items-center justify-between">
              <span className="text-xs text-slate-400 capitalize">{cat}</span>
              <span className="text-xs font-bold font-mono
                               text-slate-300 bg-surface-800
                               px-2 py-0.5 rounded-lg">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

// ─── REVIEW PAGE ──────────────────────────────────────────────
export default function ReviewPage() {
  const { repoId }   = useParams()
  const scanStatus   = useScanStore((s) => s.scanStatus)

  const [severityFilter, setSeverityFilter] = useState('all')
  const [statusFilter,   setStatusFilter]   = useState('all')

  // Mock: find scan data from repoId
  const scan = MOCK_RECENT_SCANS.find((s) => s.repo_id === repoId)
    || MOCK_RECENT_SCANS[0]

  // Filter + sort bugs
  const filteredBugs = useMemo(() => {
    return MOCK_BUGS
      .filter((bug) => {
        const sevMatch = severityFilter === 'all' || bug.severity === severityFilter
        const stMatch  = statusFilter   === 'all' || bug.status   === statusFilter
        return sevMatch && stMatch
      })
      .sort((a, b) => severityOrder(a.severity) - severityOrder(b.severity))
  }, [severityFilter, statusFilter])

  const isScanning = scanStatus === 'scanning'

  return (
    <div className="page-container pb-20 md:pb-6 space-y-6">

      {/* Review Header */}
      <ReviewHeader scan={scan} />

      {/* Scan Progress — sirf jab scan chal raha ho */}
      {isScanning && <ScanProgressTracker />}

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Left: Bugs list — 2/3 */}
        <div className="xl:col-span-2 space-y-4">

          {isScanning ? (
            // Loading skeletons
            <>
              {[1, 2, 3].map((i) => <BugCardSkeleton key={i} />)}
            </>
          ) : filteredBugs.length === 0 ? (
            <EmptyState
              icon={Bug}
              title="No issues found"
              description="Either this filter has no results, or your code is clean!"
            />
          ) : (
            <>
              {/* Filters */}
              <BugFilters
                severity={severityFilter}
                onSeverityChange={setSeverityFilter}
                status={statusFilter}
                onStatusChange={setStatusFilter}
                total={filteredBugs.length}
              />

              {/* Bug cards */}
              <div className="space-y-3">
                {filteredBugs.map((bug, i) => (
                  <BugCard key={bug.bug_id} bug={bug} index={i} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right: Summary panel — 1/3 */}
        <div className="xl:col-span-1">
          {isScanning
            ? <StatCardSkeleton />
            : <SummaryPanel bugs={filteredBugs} />
          }
        </div>

      </div>
    </div>
  )
}