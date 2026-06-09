import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { cn } from '../../lib/cn'

// ─── TOAST STORE (Zustand-free, simple) ──────────────────────
// Simple event-based system — koi bhi component se toast trigger karo
const listeners = new Set()
let toastId = 0

export const toast = {
  success: (message, opts) => emit({ type: 'success', message, ...opts }),
  error:   (message, opts) => emit({ type: 'error',   message, ...opts }),
  warning: (message, opts) => emit({ type: 'warning', message, ...opts }),
  info:    (message, opts) => emit({ type: 'info',    message, ...opts }),
}

function emit(toast) {
  const id = ++toastId
  listeners.forEach((fn) => fn({ ...toast, id }))
}

// ─── CONFIG ──────────────────────────────────────────────────
const TOAST_CONFIG = {
  success: {
    icon:  CheckCircle,
    class: 'border-green-500/30 bg-green-500/10',
    iconClass: 'text-green-400',
  },
  error: {
    icon:  XCircle,
    class: 'border-red-500/30 bg-red-500/10',
    iconClass: 'text-red-400',
  },
  warning: {
    icon:  AlertTriangle,
    class: 'border-yellow-500/30 bg-yellow-500/10',
    iconClass: 'text-yellow-400',
  },
  info: {
    icon:  Info,
    class: 'border-blue-500/30 bg-blue-500/10',
    iconClass: 'text-blue-400',
  },
}

// ─── SINGLE TOAST ────────────────────────────────────────────
function ToastItem({ toast, onDismiss }) {
  const config = TOAST_CONFIG[toast.type] || TOAST_CONFIG.info
  const Icon   = config.icon
  const duration = toast.duration ?? 4000

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), duration)
    return () => clearTimeout(timer)
  }, [toast.id, duration, onDismiss])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60,  scale: 0.95 }}
      animate={{ opacity: 1, x: 0,   scale: 1    }}
      exit={{    opacity: 0, x: 60,  scale: 0.95 }}
      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        'flex items-start gap-3 w-80 p-3.5 rounded-xl',
        'bg-surface-900 border backdrop-blur-sm',
        'shadow-glow',
        config.class
      )}
    >
      <Icon size={16} className={cn('shrink-0 mt-0.5', config.iconClass)} />

      <p className="flex-1 text-sm text-slate-200 leading-snug">
        {toast.message}
      </p>

      <button
        onClick={() => onDismiss(toast.id)}
        className="text-slate-500 hover:text-slate-300
                   transition-colors shrink-0 mt-0.5"
      >
        <X size={14} />
      </button>
    </motion.div>
  )
}

// ─── TOAST CONTAINER — AppLayout mein render karo ─────────────
export function ToastContainer() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    function addToast(t) {
      setToasts((prev) => [...prev, t])
    }
    listeners.add(addToast)
    return () => listeners.delete(addToast)
  }, [])

  function dismiss(id) {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return createPortal(
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </AnimatePresence>
    </div>,
    document.body
  )
}