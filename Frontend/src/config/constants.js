
// ─── SCAN PIPELINE STEPS ─────────────────────────────────────
// 10-step AI pipeline jo backend mein chalta hai
// Frontend mein progress tracker in steps ko show karega
export const SCAN_STEPS = [
  { id: 'ingest',           label: 'Ingesting repository',        icon: 'Download'      },
  { id: 'build_graph',      label: 'Building dependency graph',   icon: 'GitBranch'     },
  { id: 'analyze_bugs',     label: 'Analyzing code for bugs',     icon: 'Bug'           },
  { id: 'rank_bugs',        label: 'Ranking by blast radius',     icon: 'BarChart2'     },
  { id: 'propose_fix',      label: 'Proposing minimal fixes',     icon: 'Wrench'        },
  { id: 'hallucination',    label: 'Validating AI reasoning',     icon: 'ShieldCheck'   },
  { id: 'generate_test',    label: 'Generating unit tests',       icon: 'TestTube'      },
  { id: 'run_test',         label: 'Running tests in sandbox',    icon: 'Play'          },
  { id: 'apply_fix',        label: 'Applying validated fixes',    icon: 'GitCommit'     },
  { id: 'store_result',     label: 'Storing results & patterns',  icon: 'Database'      },
]

// ─── SEVERITY LEVELS ──────────────────────────────────────────
export const SEVERITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH:     'high',
  MEDIUM:   'medium',
  LOW:      'low',
  INFO:     'info',
}

// Confidence score thresholds
export const CONFIDENCE_THRESHOLDS = {
  AUTO_COMMIT:      85, // ≥85 → auto committed
  HUMAN_APPROVAL:   60, // 60-84 → human approval needed
  ANALYSIS_ONLY:     0, // <60 → analysis only
}

// ─── FIX STATUS ───────────────────────────────────────────────
export const FIX_STATUS = {
  AUTO_COMMITTED:   'auto_committed',
  PENDING_APPROVAL: 'pending_approval',
  ANALYSIS_ONLY:    'analysis_only',
  APPROVED:         'approved',
  REJECTED:         'rejected',
}

// ─── BUG CATEGORIES ──────────────────────────────────────────
export const BUG_CATEGORIES = [
  'security',
  'performance',
  'logic',
  'syntax',
  'maintainability',
]

// ─── POLLING INTERVALS ───────────────────────────────────────
// Scan status polling kitne milliseconds mein check kare
export const POLLING_INTERVAL_MS = 2000 // 2 seconds

// ─── LOCAL STORAGE KEYS ──────────────────────────────────────
export const STORAGE_KEYS = {
  TOKEN:      'arclo_token',
  THEME:      'arclo_theme',
  USER:       'arclo_user',
}

// ─── ROUTES ──────────────────────────────────────────────────
export const ROUTES = {
  LOGIN:      '/login',
  DASHBOARD:  '/dashboard',
  REVIEW:     '/review/:repoId',
  GRAPH:      '/graph/:repoId',
  HISTORY:    '/history/:repoId',
  ANALYTICS:  '/analytics',
  SETTINGS:   '/settings',
}