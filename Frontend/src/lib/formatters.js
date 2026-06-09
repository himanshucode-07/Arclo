// src/lib/formatters.js

/**
 * Date ko readable format mein convert karo
 * "2024-01-15T10:30:00Z" → "Jan 15, 2024"
 */
export function formatDate(dateString) {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Relative time — "2 hours ago", "3 days ago"
 */
export function timeAgo(dateString) {
  if (!dateString) return '—'
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000)

  const intervals = [
    { label: 'year',   seconds: 31536000 },
    { label: 'month',  seconds: 2592000  },
    { label: 'week',   seconds: 604800   },
    { label: 'day',    seconds: 86400    },
    { label: 'hour',   seconds: 3600     },
    { label: 'minute', seconds: 60       },
  ]

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds)
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`
    }
  }
  return 'just now'
}

/**
 * Confidence score ko color class mein convert karo
 * 85+ → green, 60-84 → yellow, <60 → red
 */
export function confidenceToColor(score) {
  if (score >= 85) return 'text-green-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-red-400'
}

/**
 * Confidence score se fix status label
 */
export function confidenceToStatus(score) {
  if (score >= 85) return 'auto_committed'
  if (score >= 60) return 'pending_approval'
  return 'analysis_only'
}

/**
 * Severity ko display label
 */
export function severityLabel(severity) {
  const map = {
    critical: 'Critical',
    high:     'High',
    medium:   'Medium',
    low:      'Low',
    info:     'Info',
  }
  return map[severity?.toLowerCase()] || severity
}

/**
 * Severity ke hisaab se sort order number
 * Zyada critical = pehle dikhao
 */
export function severityOrder(severity) {
  const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 }
  return order[severity?.toLowerCase()] ?? 99
}

/**
 * Large numbers ko short form mein
 * 1500 → "1.5k", 1200000 → "1.2M"
 */
export function formatNumber(num) {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000)     return `${(num / 1_000).toFixed(1)}k`
  return String(num)
}

/**
 * File path ko short display ke liye truncate karo
 * "src/components/auth/LoginForm.jsx" → "auth/LoginForm.jsx"
 */
export function truncatePath(path, maxParts = 2) {
  if (!path) return '—'
  const parts = path.split('/')
  if (parts.length <= maxParts) return path
  return '…/' + parts.slice(-maxParts).join('/')
}

/**
 * Category ko display-friendly naam
 */
export function categoryLabel(category) {
  const map = {
    security:        'Security',
    performance:     'Performance',
    logic:           'Logic Bug',
    syntax:          'Syntax',
    maintainability: 'Maintainability',
    bug:             'Bug',
  }
  return map[category?.toLowerCase()] || category
}