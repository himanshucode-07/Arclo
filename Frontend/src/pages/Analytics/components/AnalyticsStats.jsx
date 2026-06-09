// src/pages/Analytics/components/AnalyticsStats.jsx
import { motion } from 'framer-motion'
import {
  TrendingUp,
  ShieldCheck,
  Clock,
  Percent,
} from 'lucide-react'
import { cn } from '../../../lib/cn'

const STATS = [
  {
    label:    'Fix Rate',
    value:    '76%',
    change:   '+12%',
    positive: true,
    icon:     Percent,
    color:    'text-green-400 bg-green-500/10',
  },
  {
    label:    'Avg Fix Time',
    value:    '4.2h',
    change:   '-1.1h',
    positive: true,
    icon:     Clock,
    color:    'text-blue-400 bg-blue-500/10',
  },
  {
    label:    'Auto Fixed',
    value:    '40',
    change:   '+8',
    positive: true,
    icon:     ShieldCheck,
    color:    'text-primary-400 bg-primary-500/10',
  },
  {
    label:    'Critical Open',
    value:    '6',
    change:   '-2',
    positive: true,
    icon:     TrendingUp,
    color:    'text-orange-400 bg-orange-500/10',
  },
]

export default function AnalyticsStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STATS.map((stat, i) => {
        const Icon = stat.icon
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1,  y: 0  }}
            transition={{ duration: 0.25, delay: i * 0.07 }}
            className="bg-surface-900 border border-border-dark
                       rounded-xl p-5 space-y-3
                       hover:border-border-secondary
                       transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 font-medium">
                {stat.label}
              </p>
              <div className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center',
                stat.color
              )}>
                <Icon size={15} />
              </div>
            </div>

            <p className="text-2xl font-bold font-mono text-slate-100">
              {stat.value}
            </p>

            <span className={cn(
              'text-2xs font-medium px-2 py-0.5 rounded-full',
              stat.positive
                ? 'text-green-400 bg-green-500/10'
                : 'text-red-400 bg-red-500/10'
            )}>
              {stat.change} vs last week
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}