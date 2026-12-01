import React, { useEffect, Component } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'
import MainLayout from './components/shared/MainLayout'
import LoadingSpinner from './components/shared/LoadingSpinner'

// ── Error Boundary ────────────────────────────────────────────────────────────
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  componentDidCatch(error, info) {
    console.error('[ATMS ErrorBoundary]', error, info)
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0a0b0d] flex flex-col items-center justify-center gap-4 text-white p-6">
          <div className="text-5xl">⚠️</div>
          <h1 className="text-xl font-bold text-rose-400">Something went wrong</h1>
          <pre className="text-xs text-slate-400 bg-white/5 border border-white/10 rounded-xl p-4 max-w-xl overflow-auto">
            {this.state.error?.message || 'Unknown error'}
          </pre>
          <button
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/' }}
            className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
          >
            Reload ATMS
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

// Auth Pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Protected Pages
import Dashboard from './pages/Dashboard'
import MarketExplorer from './pages/MarketExplorer'
import StockAnalysis from './pages/StockAnalysis'
import AIAssistant from './pages/AIAssistant'
import Portfolio from './pages/Portfolio'
import PaperTrading from './pages/PaperTrading'
import Journal from './pages/Journal'
import RiskManagement from './pages/RiskManagement'
import News from './pages/News'
import Alerts from './pages/Alerts'
import LearningCenter from './pages/LearningCenter'
import Profile from './pages/Profile'
import AdminPanel from './pages/AdminPanel'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return <LoadingSpinner size="fullscreen" message="Authenticating session..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

// Admin Protected Route
const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return <LoadingSpinner size="fullscreen" message="Validating admin authorization..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export const App = () => {
  const { checkAuth, isLoading, isAuthenticated } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  if (isLoading) {
    return <LoadingSpinner size="fullscreen" message="Initializing ATMS Terminal..." />
  }

  return (
    <ErrorBoundary>
      <Routes>
      {/* Root redirect */}
      <Route
        path="/"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
        }
      />

      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />}
      />

      {/* Protected Routes inside MainLayout */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/market" element={<MarketExplorer />} />
        <Route path="/analysis/:symbol?" element={<StockAnalysis />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/paper-trading" element={<PaperTrading />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/risk" element={<RiskManagement />} />
        <Route path="/news" element={<News />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/learning" element={<LearningCenter />} />
        <Route path="/profile" element={<Profile />} />

        {/* Admin Only Route */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />
      </Route>

      {/* 404 Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </ErrorBoundary>
  )
}

export default App
