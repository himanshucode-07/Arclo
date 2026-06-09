import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

export default function EmptyState({
  icon:  Icon,
  title,
  description,
  action,       // { label, onClick } — optional CTA button
  className,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex flex-col items-center justify-center',
        'py-16 px-6 text-center',
        className
      )}
    >
      {/* Icon container */}
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-surface-800
                        border border-border-dark
                        flex items-center justify-center mb-4">
          <Icon size={24} className="text-slate-600" />
        </div>
      )}

      <h3 className="text-base font-semibold text-slate-300 mb-1.5">
        {title}
      </h3>

      {description && (
        <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
          {description}
        </p>
      )}

      {action && (
        <button
          onClick={action.onClick}
          className="mt-5 px-4 py-2 rounded-lg text-sm font-medium
                     bg-primary-500 hover:bg-primary-600 text-white
                     transition-colors duration-150"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  )
}