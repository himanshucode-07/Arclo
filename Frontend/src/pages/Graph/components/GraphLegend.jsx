// src/pages/Graph/components/GraphLegend.jsx
import { cn } from '../../../lib/cn'

const EDGE_TYPES = [
  { type: 'import',  color: 'bg-primary-500', label: 'Import',  desc: 'File imports another' },
  { type: 'calls',   color: 'bg-accent-500',  label: 'Calls',   desc: 'Function call (animated)' },
  { type: 'extends', color: 'bg-green-500',   label: 'Extends', desc: 'Class inheritance' },
]

const NODE_TYPES = [
  { color: 'bg-surface-700 border-border-dark', label: 'Clean file',    desc: '0 bugs' },
  { color: 'bg-yellow-500/30 border-yellow-500/40', label: 'Has bugs',  desc: '1 bug' },
  { color: 'bg-red-500/30 border-red-500/40',   label: 'Critical',      desc: '2+ bugs' },
]

export default function GraphLegend() {
  return (
    <div className="bg-surface-900 border border-border-dark
                    rounded-xl p-4 space-y-4">

      <h3 className="text-sm font-semibold text-slate-200">Legend</h3>

      {/* Edge types */}
      <div>
        <p className="text-2xs font-medium text-slate-500
                      uppercase tracking-wide mb-2">
          Connections
        </p>
        <div className="space-y-2">
          {EDGE_TYPES.map((e) => (
            <div key={e.type} className="flex items-center gap-2.5">
              {/* Line preview */}
              <div className="flex items-center gap-0.5 shrink-0">
                <div className={cn('w-8 h-0.5', e.color)} />
                <div className={cn(
                  'w-0 h-0 border-t-4 border-b-4 border-l-4',
                  'border-t-transparent border-b-transparent',
                  e.type === 'import'  && 'border-l-primary-500',
                  e.type === 'calls'   && 'border-l-accent-500',
                  e.type === 'extends' && 'border-l-green-500',
                )} />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-300">
                  {e.label}
                </span>
                <span className="text-2xs text-slate-500 ml-1.5">
                  {e.desc}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Node types */}
      <div>
        <p className="text-2xs font-medium text-slate-500
                      uppercase tracking-wide mb-2">
          File nodes
        </p>
        <div className="space-y-2">
          {NODE_TYPES.map((n) => (
            <div key={n.label} className="flex items-center gap-2.5">
              <div className={cn(
                'w-8 h-5 rounded border shrink-0',
                n.color
              )} />
              <div>
                <span className="text-xs font-medium text-slate-300">
                  {n.label}
                </span>
                <span className="text-2xs text-slate-500 ml-1.5">
                  {n.desc}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}