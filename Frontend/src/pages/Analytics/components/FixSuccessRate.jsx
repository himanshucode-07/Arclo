// src/pages/Analytics/components/FixSuccessRate.jsx
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'

const MOCK_FIX_DATA = [
  { week: 'Week 1', auto: 8,  approved: 3, rejected: 1 },
  { week: 'Week 2', auto: 12, approved: 5, rejected: 2 },
  { week: 'Week 3', auto: 6,  approved: 4, rejected: 3 },
  { week: 'Week 4', auto: 14, approved: 6, rejected: 1 },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-surface-800 border border-border-dark
                    rounded-xl px-4 py-3 shadow-glow-sm">
      <p className="text-xs font-semibold text-slate-300 mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name}
          className="flex items-center gap-2 text-xs">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: entry.fill }}
          />
          <span className="text-slate-400">{entry.name}:</span>
          <span className="font-bold font-mono text-slate-200">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function FixSuccessRate() {
  return (
    <div className="bg-surface-900 border border-border-dark rounded-xl p-5">

      {/* Header */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-200">
          Fix Success Rate
        </h3>
        <p className="text-2xs text-slate-500 mt-0.5">
          Weekly breakdown of auto, approved, and rejected fixes
        </p>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={MOCK_FIX_DATA}
          margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
          barCategoryGap="30%"
          barGap={3}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1e293b"
            vertical={false}
          />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 11, fill: '#475569' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#475569' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />

          <Bar
            dataKey="auto"
            name="Auto Committed"
            fill="#22c55e"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="approved"
            name="Approved"
            fill="#6366f1"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="rejected"
            name="Rejected"
            fill="#ef4444"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Summary chips */}
      <div className="flex items-center gap-3 mt-4 flex-wrap">
        {[
          { label: 'Auto Committed', color: 'bg-green-500',   value: '40' },
          { label: 'Approved',       color: 'bg-primary-500', value: '18' },
          { label: 'Rejected',       color: 'bg-red-500',     value: '7'  },
        ].map((item) => (
          <div key={item.label}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl
                       bg-surface-800 border border-border-dark">
            <span className={`w-2 h-2 rounded-full ${item.color}`} />
            <span className="text-2xs text-slate-400">{item.label}</span>
            <span className="text-2xs font-bold font-mono text-slate-200">
              {item.value}
            </span>
          </div>
        ))}
      </div>

    </div>
  )
}