// src/pages/Graph/GraphPage.jsx
import { useState } from 'react'
import { motion }   from 'framer-motion'
import {
  GitBranch,
  Maximize2,
  Minimize2,
} from 'lucide-react'

import DependencyGraph from './components/DependencyGraph'
import GraphLegend     from './components/GraphLegend'
import GraphStats      from './components/GraphStats'
import EmptyState      from '../../components/feedback/EmptyState'

import { useScanStore } from '../../store/scanStore'
import { cn }           from '../../lib/cn'

export default function GraphPage() {
  const repoId     = useScanStore((s) => s.repoId)
  const repoUrl    = useScanStore((s) => s.repoUrl)
  const [fullscreen, setFullscreen] = useState(false)

  const repoName = repoUrl?.split('/').filter(Boolean).pop()

  // Agar koi scan nahi chala toh empty state dikhao
  if (!repoId) {
    return (
      <div className="page-container">
        <EmptyState
          icon={GitBranch}
          title="No repository scanned"
          description="Scan a repository first to view its dependency graph."
          action={{
            label:   'Go to Dashboard',
            onClick: () => window.location.href = '/dashboard',
          }}
        />
      </div>
    )
  }

  return (
    <div className={cn(
      'space-y-5',
      fullscreen
        ? 'fixed inset-0 z-50 bg-surface-950 p-4 flex flex-col'
        : 'page-container pb-20 md:pb-6'
    )}>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1,  y: 0  }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Dependency Graph
          </h1>
          {repoName && (
            <p className="text-sm text-slate-500 font-mono mt-0.5">
              {repoName}
            </p>
          )}
        </div>

        {/* Fullscreen toggle */}
        <button
          onClick={() => setFullscreen((p) => !p)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl
                     bg-surface-900 border border-border-dark
                     text-sm text-slate-400
                     hover:text-slate-200 hover:border-border-secondary
                     transition-all duration-150"
        >
          {fullscreen
            ? <><Minimize2 size={14} /> Exit fullscreen</>
            : <><Maximize2 size={14} /> Fullscreen</>
          }
        </button>
      </motion.div>

      {/* Stats row */}
      {!fullscreen && <GraphStats />}

      {/* Main content */}
      <div className={cn(
        'grid gap-5',
        fullscreen
          ? 'flex-1 grid-cols-1'
          : 'grid-cols-1 xl:grid-cols-4'
      )}>

        {/* Graph — takes most space */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1,  scale: 1    }}
          transition={{ duration: 0.4 }}
          className={cn(
            fullscreen ? 'h-full' : 'xl:col-span-3 h-[520px]'
          )}
        >
          <DependencyGraph />
        </motion.div>

        {/* Legend — right sidebar, hidden in fullscreen */}
        {!fullscreen && (
          <div className="xl:col-span-1">
            <GraphLegend />
          </div>
        )}

      </div>

    </div>
  )
}