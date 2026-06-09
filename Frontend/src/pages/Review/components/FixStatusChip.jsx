// src/pages/Review/components/FixStatusChip.jsx
import { GitCommit, Clock, Eye } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { FIX_STATUS } from '../../../config/constants'

const STATUS_CONFIG = {
  [FIX_STATUS.AUTO_COMMITTED]: {
    label: 'Auto Committed',
    icon:  GitCommit,
    class: 'bg-green-500/10 text-green-400 border-green-500/20',
  },
  [FIX_STATUS.PENDING_APPROVAL]: {
    label: 'Pending Approval',
    icon:  Clock,
    class: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  },
  [FIX_STATUS.ANALYSIS_ONLY]: {
    label: 'Analysis Only',
    icon:  Eye,
    class: 'bg-surface-800 text-slate-400 border-border-dark',
  },
  [FIX_STATUS.APPROVED]: {
    label: 'Approved',
    icon:  GitCommit,
    class: 'bg-green-500/10 text-green-400 border-green-500/20',
  },
  [FIX_STATUS.REJECTED]: {
    label: 'Rejected',
    icon:  Eye,
    class: 'bg-red-500/10 text-red-400 border-red-500/20',
  },
}

export default function FixStatusChip({ status, size = 'md' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG[FIX_STATUS.ANALYSIS_ONLY]
  const Icon   = config.icon

  const sizeClass = {
    sm: 'px-2 py-0.5 text-2xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
  }

  return (
    <span className={cn(
      'inline-flex items-center font-medium',
      'rounded-full border whitespace-nowrap',
      config.class,
      sizeClass[size]
    )}>
      <Icon size={size === 'sm' ? 10 : 11} className="shrink-0" />
      {config.label}
    </span>
  )
}