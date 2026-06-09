// src/pages/Analytics/components/CategoryBreakdown.jsx
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'
import { cn } from '../../../lib/cn'

const MOCK_CATEGORY_DATA = [
  { name: 'Security',        value: 28, color: '#f97316' },
  { name: 'Performance',     value: 22, color: '#3b82f6' },
  { name: 'Logic',           value: 31, color: '#ef4444' },
  { name: 'Syntax',          value: 9,  color: '#a855f7' },
  { name: 'Maintainability', value: 10, color: '#22c55e' },
]

const TOTAL = MOCK_CATEGORY_DATA.reduce((s, d) => s + d.value, 0)

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload

  return (
    <div className="bg-surface-800 border border-border-dark
                    rounded-xl px-3 py-2.5 shadow-glow-sm">
      <p className="text-xs font-semibold text-slate-200">
        {d.name}
      </p>
      <p className="text-xs text-slate-400 mt-0.5">
        <span className="font-bold font-mono text-slate-200">{d.value}</span>
        {' '}bugs ({Math.round((d.value / TOTAL) * 100)}%)
      </p>
    </div>
  )
}

export default function CategoryBreakdown() {
  return (
    <div className="bg-surface-900 border border-border-dark rounded-xl p-5">

      {/* Header */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-200">
          By Category
        </h3>
        <p className="text-2xs text-slate-500 mt-0.5">
          Distribution across bug types
        </p>
      </div>

      <div className="flex items-center gap-6">

        {/* Donut chart */}
        <div className="relative shrink-0">
          <ResponsiveContainer width={140} height={140}>
            <PieChart>
              <Pie
                data={MOCK_CATEGORY_DATA}
                cx="50%"
                cy="50%"
                innerRadius={42}
                outerRadius={62}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {MOCK_CATEGORY_DATA.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col
                          items-center justify-center
                          pointer-events-none">
            <span className="text-xl font-bold text-slate-200 font-mono">
              {TOTAL}
            </span>
            <span className="text-2xs text-slate-500">total</span>
          </div>
        </div>

        {/* Legend list */}
        <div className="flex-1 space-y-2.5">
          {MOCK_CATEGORY_DATA.map((d) => (
            <div key={d.name}
              className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: d.color }}
                />
                <span className="text-xs text-slate-400 truncate">
                  {d.name}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-bold font-mono text-slate-300">
                  {d.value}
                </span>
                <span className="text-2xs text-slate-600 w-8 text-right">
                  {Math.round((d.value / TOTAL) * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}