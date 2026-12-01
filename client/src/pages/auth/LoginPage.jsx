import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import {
  TrendingUp,
  Eye,
  EyeOff,
  Activity,
  Bot,
  Repeat,
  ShieldCheck,
  ArrowRight,
  X,
  Mail,
  ExternalLink
} from 'lucide-react'
import useAuthStore from '../../store/authStore'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required')
})

export const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showFounder, setShowFounder] = useState(false)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      await login(data.email, data.password)
      toast.success('Welcome to ATMS!')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFillDemo = () => {
    setValue('email', 'demo@atms.com')
    setValue('password', 'Demo1234')
  }

  return (
    <div className="min-h-screen w-screen flex bg-[#0a0b0d] text-white relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Left Feature Showcase (Desktop Only) */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 relative z-10 border-r border-white/5 bg-gradient-to-br from-[#0d0f14]/80 to-transparent">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 shadow-xl shadow-emerald-500/25">
              <TrendingUp className="h-6 w-6 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight gradient-text">ATMS</span>
              <span className="block text-xs font-semibold text-slate-400 tracking-wider uppercase">
                AI Trade Management System
              </span>
            </div>
          </div>

          <div className="mt-20 max-w-lg">
            {/* ✅ Removed "Next-Generation Algorithmic Trading Intelligence" pill */}
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              Master the Markets with Precision AI Analysis.
            </h1>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Real-time multi-asset market analytics, institutional-grade risk models, paper trading execution, and automated trading journal logs.
            </p>
          </div>
        </div>

        {/* Feature Bullets */}
        <div className="grid grid-cols-1 gap-4 max-w-lg my-8">
          <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Live Market Streaming</h4>
              <p className="text-[11px] text-slate-400">
                Low-latency ticks for NSE large caps, sector indices, and crypto assets.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-lg bg-cyan-500/15 text-cyan-400 shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Gemini-Powered AI Copilot</h4>
              <p className="text-[11px] text-slate-400">
                Instant technical synthesis, catalyst identification, and support-resistance detection.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-lg bg-violet-500/15 text-violet-400 shrink-0">
              <Repeat className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Simulated Paper Execution</h4>
              <p className="text-[11px] text-slate-400">
                Realistic zero-risk portfolio execution with dynamic P&L and risk ratios.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-[11px] text-slate-500 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Strictly educational &amp; quantitative simulation environment.</span>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-md glass-card p-8 border border-white/10 bg-[#151920]/80 shadow-2xl">
          {/* Mobile Brand */}
          <div className="flex lg:hidden items-center gap-2.5 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500">
              <TrendingUp className="h-5 w-5 text-slate-950 font-bold" />
            </div>
            <span className="text-lg font-black gradient-text">ATMS</span>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white tracking-tight">Welcome back</h2>
            <p className="text-xs text-slate-400 mt-1">
              Sign in to access your trading cockpit and AI analysis
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="trader@atms.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/60 transition-all font-mono"
              />
              {errors.email && (
                <p className="text-[11px] text-rose-400 mt-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/60 transition-all font-mono pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-rose-400 mt-1 font-medium">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {isSubmitting ? (
                <span className="inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo */}
          <div className="mt-5 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-cyan-300 block">Explore in Demo Mode:</span>
              <span className="text-slate-400 text-[11px] font-mono">demo@atms.com / Demo1234</span>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="px-2.5 py-1 text-[11px] font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg transition-colors"
            >
              Autofill
            </button>
          </div>

          {/* Register */}
          <p className="mt-6 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-semibold underline">
              Create one now
            </Link>
          </p>
        </div>
      </div>

      {/* ✅ Meet the Founder — fixed bottom-RIGHT, larger & polished */}
      <button
        onClick={() => setShowFounder(true)}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#151920]/90 border border-white/10 hover:border-emerald-500/40 backdrop-blur-sm shadow-xl hover:shadow-emerald-500/10 transition-all group"
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-sm font-black text-slate-950 shadow-md shadow-emerald-500/30 shrink-0">
          SM
        </div>
        <div className="text-left">
          <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
            Shamnath M
          </p>
          <p className="text-[10px] text-slate-500">Meet the Founder ↗</p>
        </div>
      </button>

      {/* Founder Modal */}
      {showFounder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowFounder(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d1117] p-8 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setShowFounder(false)}
              className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Avatar */}
            <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-2xl font-black text-slate-950 shadow-lg shadow-emerald-500/30">
              SM
            </div>

            {/* Identity */}
            <h2 className="text-xl font-extrabold text-white tracking-tight">Shamnath M</h2>
            <p className="text-sm font-semibold text-emerald-400 mt-1">Founder &amp; Developer</p>
            <p className="text-xs text-slate-400 mt-1">Final Year Student · Vel Tech Multi Tech</p>

            <div className="my-5 border-t border-white/10" />

            {/* Links */}
            <div className="flex flex-col gap-3">
              <a
                href="mailto:shamnath243@gmail.com"
                className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-slate-300 hover:text-white hover:bg-white/[0.08] transition-all"
              >
                <Mail className="w-4 h-4 text-emerald-400" />
                shamnath243@gmail.com
              </a>
              <a
                href="https://www.linkedin.com/in/shamnath-m-1717262a1/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-[#0a66c2]/20 border border-[#0a66c2]/30 text-sm text-[#5bacf9] hover:text-white hover:bg-[#0a66c2]/30 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                LinkedIn Profile ↗
              </a>
            </div>

            <p className="mt-6 text-[10px] text-slate-600">
              Built with ❤️ · ATMS — AI Trade Management System
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default LoginPage
