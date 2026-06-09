// src/pages/Dashboard/components/QuickStatsBar.jsx
import { motion } from 'framer-motion'
import {
  ScanLine,
  Bug,
  ShieldCheck,
  HeartPulse,
} from 'lucide-react'
import { cn } from '../../../lib/cn'
import { MOCK_STATS } from '../../../mock/mockData'

const STATS = [
  {
    label:   'Total Scans',
    key:     'total_scans',
    icon:    ScanLine,
    color:   'text-blue-400',
    bgColor: 'bg-blue-500/10',
    suffix:  '',
  },
  {
    label:   'Bugs Found',
    key:     'bugs_found',
    icon:    Bug,
    color:   'text-red-400',
    bgColor: 'bg-red-500/10',
    suffix:  '',
  },
  {
    label:   'Bugs Fixed',
    key:     'bugs_fixed',
    icon:    ShieldCheck,
    color:   'text-green-400',
    bgColor: 'bg-green-500/10',
    suffix:  '',
  },
  {
    label:   'Avg Health',
    key:     'avg_health',
    icon:    HeartPulse,
    color:   'text-primary-400',
    bgColor: 'bg-primary-500/10',
    suffix:  '%',
  },
]

// ─── SINGLE STAT CARD ─────────────────────────────────────────
function StatCard({ stat, value, index }) {
  const Icon = stat.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0  }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
      className={cn(
        'bg-surface-900 border border-border-dark rounded-xl p-5',
        'flex items-center justify-between',
        'hover:border-border-secondary transition-all duration-200',
        'group'
      )}
    >
      {/* Left: Label + Value */}
      <div>
        <p className="text-xs font-medium text-slate-500 mb-1.5">
          {stat.label}
        </p>
        <p className={cn(
          'text-2xl font-bold font-mono',
          stat.color
        )}>
          {value}{stat.suffix}
        </p>
      </div>

      {/* Right: Icon */}
      <div className={cn(
        'w-10 h-10 rounded-xl flex items-center justify-center',
        'transition-transform duration-200 group-hover:scale-110',
        stat.bgColor
      )}>
        <Icon size={18} className={stat.color} />
      </div>
    </motion.div>
  )
}

// ─── STATS BAR ────────────────────────────────────────────────
export default function QuickStatsBar() {
  const stats = MOCK_STATS

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STATS.map((stat, i) => (
        <StatCard
          key={stat.key}
          stat={stat}
          value={stats[stat.key]}
          index={i}
        />
      ))}
    </div>
  )
}