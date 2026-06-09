// src/pages/Dashboard/components/RepoInputCard.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Globe,
  Loader2,
  ArrowRight,
  GitBranch,
  Sparkles,
} from 'lucide-react'

import { useScanStore } from '../../../store/scanStore'
import { toast }        from '../../../components/feedback/Toast'
import { cn }           from '../../../lib/cn'

// Example URLs — user ko guide karne ke liye
const EXAMPLE_URLS = [
  'https://github.com/username/my-backend-api',
  'https://github.com/username/auth-service',
  'https://gitlab.com/username/ml-pipeline',
]

export default function RepoInputCard() {
  const navigate    = useNavigate()
  const setRepoUrl  = useScanStore((s) => s.setRepoUrl)
  const startScan   = useScanStore((s) => s.startScan)
  const scanStatus  = useScanStore((s) => s.scanStatus)

  const [url,   setUrl]   = useState('')
  const [error, setError] = useState(null)

  const isLoading = scanStatus === 'scanning'

  // Basic URL validation
  function validateUrl(input) {
    const trimmed = input.trim()
    if (!trimmed) return 'Please enter a repository URL'
    if (!trimmed.startsWith('https://github.com') &&
        !trimmed.startsWith('https://gitlab.com')) {
      return 'Only GitHub and GitLab URLs are supported'
    }
    const parts = trimmed.replace('https://', '').split('/')
    if (parts.length < 3) return 'Please enter a full repository URL'
    return null
  }

  async function handleScan(e) {
    e.preventDefault()

    const validationError = validateUrl(url)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setRepoUrl(url.trim())

    try {
      // TODO: Real API call
      // const res = await apiClient.startScan(url.trim())
      // startScan(res.scan_id, res.repo_id)

      // Mock: fake scan_id aur repo_id
      startScan('scan_mock_001', 'repo_001')
      toast.success('Scan started! Analyzing your repository...')

      // Review page par navigate karo
      navigate('/review/repo_001')

    } catch (err) {
      setError(err.message || 'Failed to start scan')
      toast.error('Failed to start scan. Please try again.')
    }
  }

  function handleExampleClick(exampleUrl) {
    setUrl(exampleUrl)
    setError(null)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0  }}
      transition={{ duration: 0.3 }}
      className={cn(
        'relative bg-surface-900 border border-border-dark rounded-xl',
        'p-6 overflow-hidden'
      )}
    >
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-64 h-64
                      bg-primary-500/5 rounded-full blur-3xl
                      pointer-events-none -translate-y-1/2 translate-x-1/2" />

      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-xl bg-primary-500/15
                        flex items-center justify-center">
          <Sparkles size={18} className="text-primary-400" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-200">
            Scan a Repository
          </h2>
          <p className="text-xs text-slate-500">
            AI will analyze bugs, security issues, and performance problems
          </p>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleScan} className="space-y-3">

        {/* URL Input */}
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
            <Globe size={16} className="text-slate-500" />
          </div>

          <input
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value)
              setError(null)
            }}
            placeholder="https://github.com/username/repository"
            disabled={isLoading}
            className={cn(
              'w-full pl-10 pr-4 py-3 rounded-xl',
              'bg-surface-800 border text-sm',
              'text-slate-200 placeholder:text-slate-600',
              'focus:outline-none focus:ring-1',
              'transition-all duration-150',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error
                ? 'border-red-500/50 focus:ring-red-500/50'
                : 'border-border-dark focus:ring-primary-500/50 focus:border-primary-500/30'
            )}
          />
        </div>

        {/* Error message */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1,  y: 0  }}
            className="text-xs text-red-400 flex items-center gap-1.5 px-1"
          >
            <span className="w-1 h-1 rounded-full bg-red-400 shrink-0" />
            {error}
          </motion.p>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className={cn(
            'w-full py-3 px-4 rounded-xl',
            'bg-primary-500 hover:bg-primary-600',
            'text-white text-sm font-semibold',
            'flex items-center justify-center gap-2',
            'transition-all duration-150',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'shadow-glow-sm hover:shadow-glow',
            'group'
          )}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Starting scan...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Start AI Scan
              <ArrowRight
                size={16}
                className="transition-transform duration-150
                           group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>
      </form>

      {/* Example URLs */}
      <div className="mt-4">
        <p className="text-2xs text-slate-600 mb-2 uppercase tracking-wide font-medium">
          Try an example
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_URLS.map((exUrl) => {
            const name = exUrl.split('/').pop()
            return (
              <button
                key={exUrl}
                onClick={() => handleExampleClick(exUrl)}
                disabled={isLoading}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-lg',
                  'text-2xs font-medium font-mono',
                  'bg-surface-800 border border-border-dark',
                  'text-slate-400 hover:text-slate-200',
                  'hover:border-border-secondary',
                  'transition-all duration-150',
                  'disabled:opacity-40 disabled:cursor-not-allowed'
                )}
              >
                <GitBranch size={10} />
                {name}
              </button>
            )
          })}
        </div>
      </div>

    </motion.div>
  )
}