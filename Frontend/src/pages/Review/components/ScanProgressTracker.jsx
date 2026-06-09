// src/pages/Review/components/ScanProgressTracker.jsx
import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  Loader2,
  Download,
  GitBranch,
  Bug,
  BarChart2,
  Wrench,
  ShieldCheck,
  TestTube2,
  Play,
  GitCommit,
  Database,
} from 'lucide-react'

import { useScanStore }  from '../../../store/scanStore'
import { SCAN_STEPS }    from '../../../config/constants'
import { cn }            from '../../../lib/cn'

// Icon map — constants mein string naam hai, yahan actual component
const ICON_MAP = {
  Download:   Download,
  GitBranch:  GitBranch,
  Bug:        Bug,
  BarChart2:  BarChart2,
  Wrench:     Wrench,
  ShieldCheck:ShieldCheck,
  TestTube:   TestTube2,
  Play:       Play,
  GitCommit:  GitCommit,
  Database:   Database,
}

// Step ka status nikalo
function getStepStatus(stepIndex, currentStep, completedSteps, stepId) {
  if (completedSteps.includes(stepId)) return 'done'
  if (stepIndex === currentStep)       return 'active'
  if (stepIndex < currentStep)         return 'done'
  return 'pending'
}

// ─── SINGLE STEP ──────────────────────────────────────────────
function StepItem({ step, index, status }) {
  const Icon = ICON_MAP[step.icon] || Bug

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1,  x: 0   }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl',
        'transition-all duration-300',
        status === 'active'  && 'bg-primary-500/10 border border-primary-500/20',
        status === 'done'    && 'opacity-60',
        status === 'pending' && 'opacity-30',
      )}
    >
      {/* Step icon / spinner / check */}
      <div className={cn(
        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
        'transition-all duration-300',
        status === 'done'    && 'bg-green-500/15',
        status === 'active'  && 'bg-primary-500/20',
        status === 'pending' && 'bg-surface-800',
      )}>
        {status === 'done' && (
          <Check size={14} className="text-green-400" />
        )}
        {status === 'active' && (
          <Loader2 size={14} className="text-primary-400 animate-spin" />
        )}
        {status === 'pending' && (
          <Icon size={14} className="text-slate-600" />
        )}
      </div>

      {/* Step label */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          'text-sm font-medium transition-colors duration-300',
          status === 'done'    && 'text-slate-400',
          status === 'active'  && 'text-primary-300',
          status === 'pending' && 'text-slate-600',
        )}>
          {step.label}
        </p>
      </div>

      {/* Status indicator */}
      {status === 'active' && (
        <motion.div
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0"
        />
      )}
      {status === 'done' && (
        <span className="text-2xs text-green-500 font-medium shrink-0">
          Done
        </span>
      )}
    </motion.div>
  )
}

// ─── SCAN PROGRESS TRACKER ────────────────────────────────────
export default function ScanProgressTracker() {
  const scanStatus    = useScanStore((s) => s.scanStatus)
  const currentStep   = useScanStore((s) => s.currentStep)
  const completedSteps= useScanStore((s) => s.completedSteps)
  const updateStep    = useScanStore((s) => s.updateStep)
  const completeScan  = useScanStore((s) => s.completeScan)

  // Mock: simulate step-by-step progress
  // Real mein backend polling yeh karega
  useEffect(() => {
    if (scanStatus !== 'scanning') return

    let stepIndex = 0
    const interval = setInterval(() => {
      if (stepIndex < SCAN_STEPS.length) {
        updateStep(SCAN_STEPS[stepIndex].id)
        stepIndex++
      } else {
        clearInterval(interval)
        completeScan()
      }
    }, 1200) // Har 1.2 seconds mein ek step

    return () => clearInterval(interval)
  }, [scanStatus])

  // Agar scan chal nahi raha toh render mat karo
  if (scanStatus !== 'scanning') return null

  const totalDone = completedSteps.length
  const progress  = Math.round((totalDone / SCAN_STEPS.length) * 100)

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1,  y: 0  }}
        exit={{    opacity: 0,  y: -8 }}
        transition={{ duration: 0.3 }}
        className="bg-surface-900 border border-border-dark rounded-xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border-dark">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Loader2 size={15} className="text-primary-400 animate-spin" />
              <h3 className="text-sm font-semibold text-slate-200">
                AI Scan in Progress
              </h3>
            </div>
            <span className="text-xs font-mono text-primary-400 font-bold">
              {progress}%
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-surface-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Steps list */}
        <div className="p-3 space-y-1">
          {SCAN_STEPS.map((step, index) => {
            const status = getStepStatus(
              index,
              currentStep,
              completedSteps,
              step.id
            )
            return (
              <StepItem
                key={step.id}
                step={step}
                index={index}
                status={status}
              />
            )
          })}
        </div>

      </motion.div>
    </AnimatePresence>
  )
}