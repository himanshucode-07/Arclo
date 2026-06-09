// src/pages/Analytics/components/BugTrendChart.jsx
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { cn } from '../../../lib/cn'

const MOCK_TREND_DATA = [
  { date: 'Jan 8',  found: 12, fixed: 4  },
  { date: 'Jan 9',  found: 8,  fixed: 7  },
  { date: 'Jan 10', found: 15, fixed: 9  },
  { date: 'Jan 11', found: 6,  fixed: 11 },
  { date: 'Jan 12', found: 3,  fixed: 8  },
  { date: 'Jan 13', found: 23, fixed: 6  },
  { date: 'Jan 14', found: 7,  fixed: 14 },
  { date: 'Jan 15', found: 14, fixed: 10 },
]

// Custom tooltip styling — dark theme ke saath match kare
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-surface-800 border border-border-dark
                    rounded-xl px-4 py-3 shadow-glow-sm">
      <p className="text-xs font-semibold text-slate-300 mb-2">
        {label}
      </p>
      {payload.map((entry) => (
        <div key={entry.name}
          className="flex items-center gap-2 text-xs">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: entry.color }}
          />
          <span className="text-slate-400 capitalize">
            {entry.name}:
          </span>
          <span className="font-bold font-mono text-slate-200">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function BugTrendChart() {
  return (
    <div className="bg-surface-900 border border-border-dark rounded-xl p-5">

      {/* Header */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-200">
          Bug Trend
        </h3>
        <p className="text-2xs text-slate-500 mt-0.5">
          Bugs found vs fixed over time
        </p>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={220}>
        <LineChart
          data={MOCK_TREND_DATA}
          margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
        >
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
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, color: '#94a3b8' }}
          />

          {/* Bugs found — red */}
          <Line
            type="monotone"
            dataKey="found"
            name="Found"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ r: 3, fill: '#ef4444', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#ef4444' }}
          />

          {/* Bugs fixed — green */}
          <Line
            type="monotone"
            dataKey="fixed"
            name="Fixed"
            stroke="#22c55e"
            strokeWidth={2}
            dot={{ r: 3, fill: '#22c55e', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#22c55e' }}
          />
        </LineChart>
      </ResponsiveContainer>

    </div>
  )
}