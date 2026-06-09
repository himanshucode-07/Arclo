// src/pages/History/HistoryPage.jsx
import { useState } from 'react'
import { motion }   from 'framer-motion'
import { History }  from 'lucide-react'

import FixTable        from './components/FixTable'
import HistoryFilters  from './components/HistoryFilters'
import PatternInsights from './components/PatternInsights'
import HealthScoreCard from './components/HealthScoreCard'
import EmptyState      from '../../components/feedback/EmptyState'

import { useScanStore }  from '../../store/scanStore'
import { MOCK_HISTORY }  from '../../mock/mockData'

export default function HistoryPage() {
  const repoId  = useScanStore((s) => s.repoId)
  const repoUrl = useScanStore((s) => s.repoUrl)

  const [filters, setFilters] = useState({
    status:   'all',
    severity: 'all',
    search:   '',
  })

  const repoName = repoUrl?.split('/').filter(Boolean).pop()

  // No scan yet
  if (!repoId) {
    return (
      <div className="page-container">
        <EmptyState
          icon={History}
          title="No history yet"
          description="Scan a repository first to see fix history and patterns."
          action={{
            label:   'Go to Dashboard',
            onClick: () => window.location.href = '/dashboard',
          }}
        />
      </div>
    )
  }

  return (
    <div className="page-container pb-20 md:pb-6 space-y-6">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1,  y: 0  }}
        transition={{ duration: 0.25 }}
      >
        <h1 className="text-xl font-bold text-slate-100">
          Fix History
        </h1>
        {repoName && (
          <p className="text-sm text-slate-500 font-mono mt-0.5">
            {repoName}
          </p>
        )}
      </motion.div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Left: Table — 2/3 */}
        <div className="xl:col-span-2 space-y-4">

          {/* Filters */}
          <HistoryFilters
            filters={filters}
            onChange={setFilters}
          />

          {/* Table */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1,  y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <FixTable filters={filters} />
          </motion.div>

        </div>

        {/* Right: Insights — 1/3 */}
        <div className="xl:col-span-1 space-y-5">
          <HealthScoreCard score={62} />
          <PatternInsights />
        </div>

      </div>

    </div>
  )
}