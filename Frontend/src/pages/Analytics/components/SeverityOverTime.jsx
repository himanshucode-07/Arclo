// src/pages/Analytics/components/SeverityOverTime.jsx
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

const MOCK_SEVERITY_DATA = [
  { date: 'Jan 8',  critical: 2, high: 4, medium: 3, low: 3  },
  { date: 'Jan 9',  critical: 1, high: 3, medium: 2, low: 2  },
  { date: 'Jan 10', critical: 3, high: 5, medium: 4, low: 3  },
  { date: 'Jan 11', critical: 1, high: 2, medium: 2, low: 1  },
  { date: 'Jan 12', critical: 0, high: 1, medium: 1, low: 1  },
  { date: 'Jan 13', critical: 4, high: 8, medium: 6, low: 5  },
  { date: 'Jan 14', critical: 2, high: 3, medium: 1, low: 1  },
  { date: 'Jan 15', critical: 2, high: 5, medium: 4, low: 3  },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-800 border border-border-dark
                    rounded-xl px-4 py-3 shadow-glow-sm">
      <p className="text-xs font-semibold text-slate-300 mb-2">{label}</p>
      {[...payload].reverse().map((entry) => (
        <div key={entry.name}
          className="flex items-center gap-2 text-xs">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: entry.fill }}
          />
          <span className="text-slate-400 capitalize">{entry.name}:</span>
          <span className="font-bold font-mono text-slate-200">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function SeverityOverTime() {
  return (
    <div className="bg-surface-900 border border-border-dark rounded-xl p-5">

      {/* Header */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-200">
          Severity Over Time
        </h3>
        <p className="text-2xs text-slate-500 mt-0.5">
          How bug severity has changed across scans
        </p>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <AreaChart
          data={MOCK_SEVERITY_DATA}
          margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
        >
          <defs>
            {[
              { id: 'critical', color: '#ef4444' },
              { id: 'high',     color: '#f97316' },
              { id: 'medium',   color: '#eab308' },
              { id: 'low',      color: '#22c55e' },
            ].map(({ id, color }) => (
              <linearGradient
                key={id}
                id={`grad-${id}`}
                x1="0" y1="0" x2="0" y2="1"
              >
                <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0}   />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1e293b"
            vertical={false}
          />
          <XAxis
            dataKey="date"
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

          {[
            { key: 'low',      color: '#22c55e' },
            { key: 'medium',   color: '#eab308' },
            { key: 'high',     color: '#f97316' },
            { key: 'critical', color: '#ef4444' },
          ].map(({ key, color }) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              stackId="1"
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#grad-${key})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>

    </div>
  )
}