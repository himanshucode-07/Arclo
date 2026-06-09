import axios from 'axios'

// Base URL — jab backend ready ho, sirf yeh ek line change karo
// Abhi mock mode mein hai, isliye placeholder
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Axios instance create karo with defaults
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds — scan operation ke liye kaafi
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── REQUEST INTERCEPTOR ────────────────────────────────────
// Har request se pehle run hota hai
// JWT token automatically header mein add karta hai
api.interceptors.request.use(
  (config) => {
    // localStorage se token lo
    const token = localStorage.getItem('arclo_token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// ─── RESPONSE INTERCEPTOR ───────────────────────────────────
// Har response ke baad run hota hai
// 401 (Unauthorized) pe automatically logout karo
api.interceptors.response.use(
  (response) => {
    // Success — response data directly return karo
    return response.data
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired ya invalid — user ko logout karo
      localStorage.removeItem('arclo_token')
      window.location.href = '/login'
    }

    // Error message extract karo backend format se
    // FastAPI format: { detail: "error message" }
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong'

    // Reject karo with clean error object
    return Promise.reject(new Error(message))
  }
)

// ─── API METHODS ─────────────────────────────────────────────
// Yeh functions components/hooks mein use honge

export const apiClient = {

  // Auth
  login: (credentials) => api.post('/api/auth/login', credentials),

  // Scan
  startScan:   (repoUrl) => api.post('/api/scan', { repo_url: repoUrl }),
  getScanStatus: (scanId) => api.get(`/api/scan/${scanId}/status`),

  // Bugs
  getBugs: (repoId) => api.get(`/api/bugs/${repoId}`),

  // Fix
  triggerFix:    (bugId)  => api.post(`/api/fix/${bugId}`),
  getFixStatus:  (fixId)  => api.get(`/api/fix/${fixId}/status`),

  // Graph
  getGraph: (repoId) => api.get(`/api/graph/${repoId}`),

  // History
  getHistory: (repoId) => api.get(`/api/history/${repoId}`),

  // Health check
  healthCheck: () => api.get('/api/health'),
}

export default api