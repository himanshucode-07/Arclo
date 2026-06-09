import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // Real app mein yahan Sentry ya logging service call karo
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center
                        min-h-[300px] p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10
                          border border-red-500/20
                          flex items-center justify-center mb-4">
            <AlertTriangle size={24} className="text-red-400" />
          </div>

          <h3 className="text-base font-semibold text-slate-200 mb-1.5">
            Something went wrong
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
            This section encountered an error.
            Try refreshing or go back to the dashboard.
          </p>

          {/* Error detail — dev mode mein dikhao */}
          {import.meta.env.DEV && this.state.error && (
            <pre className="text-2xs text-red-400/70 bg-red-500/5
                            border border-red-500/10 rounded-xl
                            p-4 mb-6 max-w-lg text-left overflow-x-auto
                            font-mono">
              {this.state.error.toString()}
            </pre>
          )}

          <button
            onClick={() => {
              this.setState({ hasError: false, error: null })
              window.location.reload()
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl
                       bg-primary-500 hover:bg-primary-600
                       text-white text-sm font-medium
                       transition-colors duration-150"
          >
            <RefreshCw size={14} />
            Reload Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}