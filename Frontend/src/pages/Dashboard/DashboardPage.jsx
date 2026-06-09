// src/pages/Dashboard/DashboardPage.jsx
import QuickStatsBar   from './components/QuickStatsBar'
import RepoInputCard   from './components/RepoInputCard'
import RecentScans     from './components/RecentScans'
import ActivityTimeline from './components/ActivityTimeline'

export default function DashboardPage() {
  return (
    <div className="page-container pb-20 md:pb-6 space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-slate-100">
          Dashboard
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Scan repositories, track bugs, monitor codebase health
        </p>
      </div>

      {/* Stats row */}
      <QuickStatsBar />

      {/* Main grid: Input + Scans | Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Left col — 2/3 width */}
        <div className="xl:col-span-2 space-y-6">
          <RepoInputCard />
          <RecentScans   />
        </div>

        {/* Right col — 1/3 width */}
        <div className="xl:col-span-1">
          <ActivityTimeline />
        </div>

      </div>
    </div>
  )
}