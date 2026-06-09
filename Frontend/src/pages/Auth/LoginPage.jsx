// src/pages/Auth/LoginPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react'

import { useAuthStore } from '../../store/authStore'
import { cn }           from '../../lib/cn'

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth  = useAuthStore((s) => s.setAuth)

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass]   = useState(false)
  const [loading,  setLoading]    = useState(false)
  const [error,    setError]      = useState(null)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // TODO: Real API call jab backend ready ho
      // const res = await apiClient.login(form)
      // setAuth(res.user, res.token)

      // Abhi mock login — dev ke liye
      await new Promise((r) => setTimeout(r, 1000)) // fake delay
      setAuth(
        { name: 'Developer', email: form.email },
        'mock_jwt_token_arclo'
      )
      navigate('/dashboard')

    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-950 flex items-center
                    justify-center px-4">

      {/* Background glow effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2
                        w-96 h-96 bg-primary-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm relative"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center
                          w-12 h-12 rounded-xl mb-4
                          bg-gradient-to-br from-primary-500 to-accent-500">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">
            Welcome to Arclo
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            AI-powered codebase intelligence
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-surface-900 border border-border-dark
                        rounded-xl p-6 shadow-glow-sm">

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div>
              <label className="block text-xs font-medium
                                text-slate-400 mb-1.5">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="dev@example.com"
                required
                className={cn(
                  'w-full px-3 py-2.5 rounded-lg text-sm',
                  'bg-surface-800 border border-border-dark',
                  'text-slate-200 placeholder:text-slate-600',
                  'focus:outline-none focus:ring-1 focus:ring-primary-500',
                  'focus:border-primary-500/50',
                  'transition-all duration-150'
                )}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium
                                text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  className={cn(
                    'w-full px-3 py-2.5 pr-10 rounded-lg text-sm',
                    'bg-surface-800 border border-border-dark',
                    'text-slate-200 placeholder:text-slate-600',
                    'focus:outline-none focus:ring-1 focus:ring-primary-500',
                    'focus:border-primary-500/50',
                    'transition-all duration-150'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2
                             text-slate-500 hover:text-slate-300
                             transition-colors"
                >
                  {showPass
                    ? <EyeOff size={15} />
                    : <Eye    size={15} />
                  }
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg
                           bg-red-500/10 border border-red-500/20"
              >
                <AlertCircle size={14} className="text-red-400 shrink-0" />
                <p className="text-xs text-red-400">{error}</p>
              </motion.div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className={cn(
                'w-full py-2.5 px-4 rounded-lg',
                'bg-primary-500 hover:bg-primary-600',
                'text-white text-sm font-semibold',
                'transition-all duration-150',
                'flex items-center justify-center gap-2',
                'disabled:opacity-60 disabled:cursor-not-allowed',
                'shadow-glow-sm hover:shadow-glow'
              )}
            >
              {loading
                ? <><Loader2 size={15} className="animate-spin" /> Signing in...</>
                : 'Sign In'
              }
            </button>

          </form>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          Arclo — AI Code Intelligence Platform
        </p>
      </motion.div>
    </div>
  )
}