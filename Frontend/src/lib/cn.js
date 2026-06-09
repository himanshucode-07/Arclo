// src/lib/cn.js
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * cn() — Class Name utility
 *
 * Usage:
 *   cn('px-4 py-2', isActive && 'bg-primary-500', 'bg-surface-800')
 *   → merges properly, no conflicts
 *
 * Bina cn ke problem:
 *   className={`base-class ${isActive ? 'bg-blue-500' : ''} bg-red-500`}
 *   → ugly, conflict-prone
 *
 * cn ke saath:
 *   className={cn('base-class', isActive && 'bg-blue-500', 'bg-red-500')}
 *   → clean, tailwind-merge handles conflicts
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}