// src/pages/Review/components/BugCard.jsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  ExternalLink,
  FileCode,
  Layers,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react'

import SeverityBadge   from '../../../components/data/SeverityBadge'
import ConfidenceGauge from '../../../components/data/ConfidenceGauge'
import CategoryIcon    from '../../../components/data/CategoryIcon'
import FixStatusChip   from './FixStatusChip'
import { toast }       from '../../../components/feedback/Toast'
import { truncatePath } from '../../../lib/formatters'
import { FIX_STATUS }  from '../../../config/constants'
import { cn }          from '../../../lib/cn'

// ─── CODE DIFF BLOCK ──────────────────────────────────────────
function CodeDiff({ original, fixed }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(fixed)
    setCopied(true)
    toast.success('Fix copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl overflow-hidden border border-border-dark">

      {/* Original code — red tint */}
      <div>
        <div className="flex items-center justify-between
                        px-4 py-2 bg-red-500/5 border-b border-red-500/10">
          <span className="text-2xs font-medium text-red-400 font-mono">
            — Original
          </span>
        </div>
        <pre className={cn(
          'px-4 py-3 text-xs font-mono overflow-x-auto',
          'bg-red-500/5 text-red-300/80',
          'scrollbar-hide'
        )}>
          <code>{original}</code>
        </pre>
      </div>

      {/* Fixed code — green tint */}
      <div className="border-t border-border-dark">
        <div className="flex items-center justify-between
                        px-4 py-2 bg-green-500/5 border-b border-green-500/10">
          <span className="text-2xs font-medium text-green-400 font-mono">
            + AI Fix
          </span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                       text-2xs font-medium
                       bg-surface-800 border border-border-dark
                       text-slate-400 hover:text-slate-200
                       transition-colors duration-150"
          >
            {copied
              ? <><Check size={11} className="text-green-400" /> Copied</>
              : <><Copy size={11} /> Copy fix</>
            }
          </button>
        </div>
        <pre className={cn(
          'px-4 py-3 text-xs font-mono overflow-x-auto',
          'bg-green-500/5 text-green-300/80',
          'scrollbar-hide'
        )}>
          <code>{fixed}</code>
        </pre>
      </div>

    </div>
  )
}

// ─── FIX APPROVAL PANEL ───────────────────────────────────────
// Score 60-85 ke beech — human approval chahiye
function FixApprovalPanel({ bug, onApprove, onReject }) {
  const [loading, setLoading] = useState(null)

  async function handleApprove() {
    setLoading('approve')
    // TODO: apiClient.triggerFix(bug.bug_id)
    await new Promise((r) => setTimeout(r, 1000))
    toast.success('Fix approved and queued for commit')
    onApprove?.()
    setLoading(null)
  }

  async function handleReject() {
    setLoading('reject')
    await new Promise((r) => setTimeout(r, 600))
    toast.info('Fix rejected and marked for manual review')
    onReject?.()
    setLoading(null)
  }

  return (
    <div className="flex items-center gap-3 p-4 rounded-xl
                    bg-yellow-500/5 border border-yellow-500/15">
      <div className="flex-1">
        <p className="text-xs font-medium text-yellow-400 mb-0.5">
          Approval Required
        </p>
        <p className="text-2xs text-slate-500">
          Confidence score is between 60–85%.
          Review the fix and approve or reject.
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleReject}
          disabled={!!loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                     text-xs font-medium
                     bg-surface-800 border border-border-dark
                     text-slate-400 hover:text-red-400
                     hover:border-red-500/30
                     transition-all duration-150
                     disabled:opacity-50"
        >
          <ThumbsDown size={12} />
          Reject
        </button>
        <button
          onClick={handleApprove}
          disabled={!!loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                     text-xs font-medium
                     bg-green-500/15 border border-green-500/25
                     text-green-400 hover:bg-green-500/25
                     transition-all duration-150
                     disabled:opacity-50"
        >
          <ThumbsUp size={12} />
          {loading === 'approve' ? 'Approving...' : 'Approve'}
        </button>
      </div>
    </div>
  )
}

// ─── MAIN BUG CARD ────────────────────────────────────────────
export default function BugCard({ bug, index }) {
  const [expanded,  setExpanded]  = useState(false)
  const [status,    setStatus]    = useState(bug.status)
  const [feedback,  setFeedback]  = useState(null) // 'helpful' | 'incorrect'

  const isPendingApproval = status === FIX_STATUS.PENDING_APPROVAL

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1,  y: 0  }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      className={cn(
        'bg-surface-900 border rounded-xl overflow-hidden',
        'transition-all duration-200',
        expanded
          ? 'border-border-secondary shadow-card'
          : 'border-border-dark hover:border-border-secondary'
      )}
    >
      {/* ── COLLAPSED HEADER (always visible) ─────────────── */}
      <div
        onClick={() => setExpanded((p) => !p)}
        className="flex items-center gap-4 px-5 py-4 cursor-pointer group"
      >
        {/* Category icon */}
        <CategoryIcon category={bug.category} size="md" />

        {/* Title + file */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-200
                        group-hover:text-white transition-colors
                        leading-snug mb-0.5 truncate">
            {bug.title}
          </p>
          <div className="flex items-center gap-2">
            <FileCode size={11} className="text-slate-600 shrink-0" />
            <span className="text-2xs text-slate-500 font-mono truncate">
              {truncatePath(bug.affected_files?.[0])}
            </span>
            {bug.affected_files?.length > 1 && (
              <span className="text-2xs text-slate-600">
                +{bug.affected_files.length - 1} more
              </span>
            )}
          </div>
        </div>

        {/* Right: badges */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <SeverityBadge severity={bug.severity} size="sm" />
          <FixStatusChip  status={status}         size="sm" />
        </div>

        {/* Confidence mini */}
        <div className="hidden md:block w-16 shrink-0">
          <div className="flex justify-between mb-1">
            <span className="text-2xs text-slate-600">AI</span>
            <span className="text-2xs font-mono text-slate-400">
              {bug.confidence_score}%
            </span>
          </div>
          <div className="h-1 bg-surface-800 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full',
                bug.confidence_score >= 85 ? 'bg-green-500'  :
                bug.confidence_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
              )}
              style={{ width: `${bug.confidence_score}%` }}
            />
          </div>
        </div>

        {/* Expand toggle */}
        <div className="text-slate-600 group-hover:text-slate-400
                        transition-colors shrink-0">
          {expanded
            ? <ChevronUp  size={16} />
            : <ChevronDown size={16} />
          }
        </div>
      </div>

      {/* ── EXPANDED CONTENT ───────────────────────────────── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{    height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4
                            border-t border-border-dark pt-4">

              {/* Mobile badges */}
              <div className="flex items-center gap-2 sm:hidden flex-wrap">
                <SeverityBadge severity={bug.severity} />
                <FixStatusChip status={status} />
              </div>

              {/* Plain English Explanation */}
              <div className="bg-surface-800/50 rounded-xl p-4
                              border border-border-dark">
                <p className="text-2xs font-semibold text-slate-500
                              uppercase tracking-wide mb-2">
                  What's wrong
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {bug.plain_english_explanation}
                </p>
              </div>

              {/* OWASP / CWE tag */}
              {bug.owasp_category && (
                <div className="flex items-center gap-2">
                  <span className="text-2xs px-2 py-1 rounded-lg
                                   bg-orange-500/10 border border-orange-500/20
                                   text-orange-400 font-medium">
                    {bug.owasp_category}
                  </span>
                </div>
              )}

              {/* Affected files list */}
              {bug.affected_files?.length > 0 && (
                <div>
                  <p className="text-2xs font-semibold text-slate-500
                                uppercase tracking-wide mb-2">
                    Affected files
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {bug.affected_files.map((file) => (
                      <span
                        key={file}
                        className="flex items-center gap-1.5 px-2.5 py-1
                                   rounded-lg text-2xs font-mono
                                   bg-surface-800 border border-border-dark
                                   text-slate-400"
                      >
                        <FileCode size={10} />
                        {file}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Confidence Score — full view */}
              <ConfidenceGauge
                score={bug.confidence_score}
                showLabel
                showPercent
                size="md"
              />

              {/* Code Diff */}
              {bug.original_code && bug.fixed_code && (
                <div>
                  <p className="text-2xs font-semibold text-slate-500
                                uppercase tracking-wide mb-2">
                    Code diff
                  </p>
                  <CodeDiff
                    original={bug.original_code}
                    fixed={bug.fixed_code}
                  />
                </div>
              )}

              {/* Fix Approval Panel — pending wale bugs ke liye */}
              {isPendingApproval && (
                <FixApprovalPanel
                  bug={bug}
                  onApprove={() => setStatus(FIX_STATUS.APPROVED)}
                  onReject={()  => setStatus(FIX_STATUS.REJECTED)}
                />
              )}

              {/* Commit link — auto committed bugs ke liye */}
              {status === FIX_STATUS.AUTO_COMMITTED && bug.commit_url && (
                <a
                  href={bug.commit_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5
                             text-xs text-green-400 hover:text-green-300
                             transition-colors"
                >
                  <ExternalLink size={12} />
                  View commit on GitHub
                </a>
              )}

              {/* Feedback row */}
              <div className="flex items-center gap-3 pt-1
                              border-t border-border-dark">
                <span className="text-2xs text-slate-600">
                  Was this finding helpful?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setFeedback('helpful')
                      toast.success('Thanks for your feedback!')
                    }}
                    className={cn(
                      'flex items-center gap-1 px-2 py-1 rounded-lg',
                      'text-2xs transition-all duration-150',
                      feedback === 'helpful'
                        ? 'bg-green-500/15 text-green-400 border border-green-500/20'
                        : 'text-slate-500 hover:text-green-400 hover:bg-green-500/10'
                    )}
                  >
                    <ThumbsUp size={11} />
                    Yes
                  </button>
                  <button
                    onClick={() => {
                      setFeedback('incorrect')
                      toast.info('Marked as incorrect — we\'ll improve')
                    }}
                    className={cn(
                      'flex items-center gap-1 px-2 py-1 rounded-lg',
                      'text-2xs transition-all duration-150',
                      feedback === 'incorrect'
                        ? 'bg-red-500/15 text-red-400 border border-red-500/20'
                        : 'text-slate-500 hover:text-red-400 hover:bg-red-500/10'
                    )}
                  >
                    <ThumbsDown size={11} />
                    No
                  </button>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}