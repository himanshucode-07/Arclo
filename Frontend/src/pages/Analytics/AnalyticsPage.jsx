// src/pages/Analytics/AnalyticsPage.jsx
import { motion }      from 'framer-motion'
import { BarChart2 }   from 'lucide-react'

import AnalyticsStats   from './components/AnalyticsStats'
import BugTrendChart    from './components/BugTrendChart'
import CategoryBreakdown from './components/CategoryBreakdown'
import FixSuccessRate   from './components/FixSuccessRate'
import SeverityOverTime from './components/SeverityOverTime'
import EmptyState       from '../../components/feedback/EmptyState'

import { useScanStore } from '../../store/scanStore'

export default function AnalyticsPage() {
  const repoId  = useScanStore((s) => s.repoId)
  const repoUrl = useScanStore((s) => s.repoUrl)

  const repoName = repoUrl?.split('/').filter(Boolean).pop()

  if (!repoId) {
    return (
      <div className="page-container">
        <EmptyState
          icon={BarChart2}
          title="No data yet"
          description="Scan a repository first to view analytics and insights."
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
          Analytics
        </h1>
        {repoName && (
          <p className="text-sm text-slate-500 font-mono mt-0.5">
            {repoName}
          </p>
        )}
      </motion.div>

      {/* Top stats row */}
      <AnalyticsStats />

      {/* Charts — row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BugTrendChart />
        <CategoryBreakdown />
      </div>

      {/* Charts — row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SeverityOverTime />
        <FixSuccessRate />
      </div>

    </div>
  )
}