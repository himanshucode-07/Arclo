// src/pages/Settings/SettingsPage.jsx
import { useState } from 'react'
import { motion }   from 'framer-motion'
import {
  Sun,
  Moon,
  User,
  Key,
  Bell,
  Shield,
  ChevronRight,
  Check,
  Globe,
  Zap,
  Trash2,
} from 'lucide-react'

import { useUIStore }  from '../../store/uiStore'
import { useAuthStore } from '../../store/authStore'
import { useScanStore } from '../../store/scanStore'
import { toast }        from '../../components/feedback/Toast'
import { cn }           from '../../lib/cn'

// ─── SECTION WRAPPER ─────────────────────────────────────────
function Section({ title, description, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1,  y: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-surface-900 border border-border-dark rounded-xl overflow-hidden"
    >
      {/* Section header */}
      <div className="px-5 py-4 border-b border-border-dark">
        <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
        {description && (
          <p className="text-2xs text-slate-500 mt-0.5">{description}</p>
        )}
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </motion.div>
  )
}

// ─── SETTING ROW ─────────────────────────────────────────────
function SettingRow({ label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-200 font-medium">{label}</p>
        {description && (
          <p className="text-2xs text-slate-500 mt-0.5">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

// ─── TOGGLE SWITCH ────────────────────────────────────────────
function Toggle({ enabled, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'relative w-10 h-5.5 rounded-full transition-all duration-200',
        enabled ? 'bg-primary-500' : 'bg-surface-700'
      )}
      style={{ height: '22px' }}
    >
      <span className={cn(
        'absolute top-0.5 w-4 h-4 rounded-full bg-white',
        'shadow-sm transition-all duration-200',
        enabled ? 'left-5' : 'left-0.5'
      )} />
    </button>
  )
}

// ─── THEME SELECTOR ──────────────────────────────────────────
function ThemeSelector() {
  const theme       = useUIStore((s) => s.theme)
  const toggleTheme = useUIStore((s) => s.toggleTheme)

  return (
    <div className="flex items-center gap-2">
      {[
        { value: 'dark',  icon: Moon, label: 'Dark'  },
        { value: 'light', icon: Sun,  label: 'Light' },
      ].map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => {
            if (theme !== value) toggleTheme()
          }}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-xl',
            'text-sm font-medium border',
            'transition-all duration-150',
            theme === value
              ? 'bg-primary-500/15 border-primary-500/30 text-primary-400'
              : 'bg-surface-800 border-border-dark text-slate-400 hover:text-slate-200'
          )}
        >
          <Icon size={14} />
          {label}
          {theme === value && (
            <Check size={12} className="text-primary-400" />
          )}
        </button>
      ))}
    </div>
  )
}

// ─── SETTINGS PAGE ────────────────────────────────────────────
export default function SettingsPage() {
  const user      = useAuthStore((s) => s.user)
  const logout    = useAuthStore((s) => s.logout)
  const resetScan = useScanStore((s) => s.resetScan)

  const [notifications, setNotifications] = useState({
    scanComplete: true,
    criticalBug:  true,
    weeklyReport: false,
  })

  const [apiUrl, setApiUrl] = useState(
    import.meta.env.VITE_API_URL || 'http://localhost:8000'
  )

  function handleSaveApi() {
    toast.success('API URL saved successfully')
  }

  function handleClearData() {
    resetScan()
    toast.info('Local scan data cleared')
  }

  function handleLogout() {
    logout()
    window.location.href = '/login'
  }

  return (
    <div className="page-container pb-20 md:pb-6 space-y-6 max-w-3xl">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1,  y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <h1 className="text-xl font-bold text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your account and preferences
        </p>
      </motion.div>

      {/* ── ACCOUNT ─────────────────────────────────────── */}
      <Section
        title="Account"
        description="Your profile information"
      >
        <SettingRow
          label="Name"
          description="Your display name"
        >
          <span className="text-sm text-slate-300 font-medium">
            {user?.name || 'Developer'}
          </span>
        </SettingRow>

        <div className="border-t border-border-dark pt-4">
          <SettingRow
            label="Email"
            description="Your account email"
          >
            <span className="text-sm text-slate-300 font-mono">
              {user?.email || 'dev@arclo.dev'}
            </span>
          </SettingRow>
        </div>

        <div className="border-t border-border-dark pt-4">
          <SettingRow
            label="Plan"
            description="Current subscription"
          >
            <span className="inline-flex items-center gap-1.5
                             px-2.5 py-1 rounded-full text-xs font-medium
                             bg-primary-500/10 border border-primary-500/20
                             text-primary-400">
              <Zap size={11} />
              Free Plan
            </span>
          </SettingRow>
        </div>
      </Section>

      {/* ── APPEARANCE ──────────────────────────────────── */}
      <Section
        title="Appearance"
        description="Customize how Arclo looks"
      >
        <SettingRow
          label="Theme"
          description="Choose between dark and light mode"
        >
          <ThemeSelector />
        </SettingRow>
      </Section>

      {/* ── NOTIFICATIONS ───────────────────────────────── */}
      <Section
        title="Notifications"
        description="Control what alerts you receive"
      >
        {[
          {
            key:   'scanComplete',
            label: 'Scan Complete',
            desc:  'Notify when a repository scan finishes',
          },
          {
            key:   'criticalBug',
            label: 'Critical Bug Found',
            desc:  'Alert when a critical severity bug is detected',
          },
          {
            key:   'weeklyReport',
            label: 'Weekly Report',
            desc:  'Receive a weekly summary of your repositories',
          },
        ].map((item, i) => (
          <div key={item.key}>
            {i > 0 && <div className="border-t border-border-dark mb-4" />}
            <SettingRow label={item.label} description={item.desc}>
              <Toggle
                enabled={notifications[item.key]}
                onToggle={() =>
                  setNotifications((prev) => ({
                    ...prev,
                    [item.key]: !prev[item.key],
                  }))
                }
              />
            </SettingRow>
          </div>
        ))}
      </Section>

      {/* ── API CONFIG ──────────────────────────────────── */}
      <Section
        title="API Configuration"
        description="Backend connection settings"
      >
        <SettingRow
          label="Backend URL"
          description="Your FastAPI backend base URL"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className={cn(
                'w-64 px-3 py-2 rounded-lg text-xs font-mono',
                'bg-surface-800 border border-border-dark',
                'text-slate-300 placeholder:text-slate-600',
                'focus:outline-none focus:ring-1 focus:ring-primary-500/50',
                'transition-all duration-150'
              )}
            />
            <button
              onClick={handleSaveApi}
              className="px-3 py-2 rounded-lg text-xs font-medium
                         bg-primary-500/15 border border-primary-500/20
                         text-primary-400 hover:bg-primary-500/25
                         transition-all duration-150"
            >
              Save
            </button>
          </div>
        </SettingRow>
      </Section>

      {/* ── INTEGRATIONS ────────────────────────────────── */}
      <Section
        title="Integrations"
        description="Connected services and platforms"
      >
        <SettingRow
          label="GitHub"
          description="Connect GitHub for repository access"
        >
          <button className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-xl',
            'text-sm font-medium border',
            'bg-surface-800 border-border-dark text-slate-300',
            'hover:border-border-secondary hover:text-slate-100',
            'transition-all duration-150'
          )}>
            <Globe size={15} />
            Connect GitHub
            <ChevronRight size={13} className="text-slate-500" />
          </button>
        </SettingRow>
      </Section>

      {/* ── DANGER ZONE ─────────────────────────────────── */}
      <Section
        title="Danger Zone"
        description="Irreversible actions — proceed with caution"
      >
        <SettingRow
          label="Clear Local Data"
          description="Reset all cached scan data from this browser"
        >
          <button
            onClick={handleClearData}
            className="flex items-center gap-2 px-4 py-2 rounded-xl
                       text-sm font-medium border
                       bg-surface-800 border-border-dark text-slate-400
                       hover:text-red-400 hover:border-red-500/30
                       hover:bg-red-500/5
                       transition-all duration-150"
          >
            <Trash2 size={14} />
            Clear Data
          </button>
        </SettingRow>

        <div className="border-t border-border-dark pt-4">
          <SettingRow
            label="Sign Out"
            description="Log out from your Arclo account"
          >
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl
                         text-sm font-medium border
                         bg-red-500/10 border-red-500/20 text-red-400
                         hover:bg-red-500/20
                         transition-all duration-150"
            >
              Sign Out
            </button>
          </SettingRow>
        </div>
      </Section>

    </div>
  )
}