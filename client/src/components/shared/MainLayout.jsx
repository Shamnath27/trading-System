import React, { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Globe,
  TrendingUp,
  Bot,
  Briefcase,
  Repeat,
  BookOpen,
  Shield,
  Newspaper,
  Bell,
  GraduationCap,
  User,
  Settings2,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Activity
} from 'lucide-react'
import useAuthStore from '../../store/authStore'
import useSocket from '../../hooks/useSocket'
import TickerStrip from './TickerStrip'
import Disclaimer from './Disclaimer'

export const MainLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  // Initialize socket lifecycle across app
  useSocket()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navItems = [
    { name: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Market Explorer', to: '/market', icon: Globe },
    { name: 'Analysis', to: '/analysis', icon: TrendingUp },
    { name: 'AI Assistant', to: '/ai-assistant', icon: Bot },
    { name: 'Portfolio', to: '/portfolio', icon: Briefcase },
    { name: 'Paper Trading', to: '/paper-trading', icon: Repeat },
    { name: 'Journal', to: '/journal', icon: BookOpen },
    { name: 'Risk Management', to: '/risk', icon: Shield },
    { name: 'News', to: '/news', icon: Newspaper },
    { name: 'Alerts', to: '/alerts', icon: Bell },
    { name: 'Learning', to: '/learning', icon: GraduationCap }
  ]

  const displayName = user?.name || user?.profile?.name || 'Account'
  const userInitials = displayName !== 'Account'
    ? displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AT'

  const isAdmin = user?.role === 'admin'

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0a0b0d] text-white">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (240px wide) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-[#0d0f14] border-r border-white/[0.06] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.06]">
          <div
            onClick={() => {
              navigate('/dashboard')
              setMobileMenuOpen(false)
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <TrendingUp className="h-5 w-5 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight gradient-text">
                ATMS
              </span>
              <span className="block text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                AI Trade Management
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Mini Profile */}
        <div className="px-4 py-3 mx-3 my-2 rounded-xl bg-white/[0.02] border border-white/[0.04] flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs border border-emerald-500/30">
            {userInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {user?.name || 'Trader'}
            </p>
            <p className="text-[10px] text-emerald-400/90 font-mono capitalize flex items-center gap-1">
              {user?.role || 'Paper Trader'}
            </p>
          </div>
        </div>

        {/* Navigation Links Scrollable List */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2 text-xs font-medium rounded-lg transition-all duration-150 group ${
                    isActive
                      ? 'border-l-4 border-emerald-400 bg-emerald-500/10 text-emerald-400 font-semibold shadow-[inset_0_0_12px_rgba(16,185,129,0.08)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04] hover:scale-[1.02]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="truncate">{item.name}</span>
              </NavLink>
            )
          })}

          {/* Divider */}
          <div className="my-3 pt-2 border-t border-white/[0.06]" />

          {/* Profile Link */}
          <NavLink
            to="/profile"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2 text-xs font-medium rounded-lg transition-all duration-150 group ${
                isActive
                  ? 'border-l-4 border-emerald-400 bg-emerald-500/10 text-emerald-400 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04] hover:scale-[1.02]'
              }`
            }
          >
            <User className="w-4 h-4 shrink-0" />
            <span className="truncate">Profile</span>
          </NavLink>

          {/* Admin Panel (role: admin only) */}
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2 text-xs font-medium rounded-lg transition-all duration-150 group ${
                  isActive
                    ? 'border-l-4 border-emerald-400 bg-emerald-500/10 text-emerald-400 font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04] hover:scale-[1.02]'
                }`
              }
            >
              <Settings2 className="w-4 h-4 shrink-0 text-cyan-400" />
              <span className="truncate text-cyan-400">Admin Panel</span>
            </NavLink>
          )}
        </nav>

        {/* Disclaimer Banner at Bottom of Sidebar */}
        <Disclaimer variant="banner" />
      </aside>

      {/* Main Content Viewport */}
      <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
        {/* Animated Market Ticker Strip */}
        <TickerStrip />

        {/* Top Header Bar — sticky so it NEVER scrolls away */}
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#0d0f14] px-6 shadow-md">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400">
              <span className="text-slate-300">ATMS</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400 font-mono">NSE / Crypto</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <button
              onClick={() => navigate('/alerts')}
              className="relative p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              title="Alerts & Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs">
                  {userInitials}
                </div>
                <span className="hidden md:inline text-xs font-medium text-slate-200">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 rounded-xl border border-white/20 bg-[#0d1117] p-1.5 shadow-2xl z-50 animate-fade-in"
                  onClick={() => setUserDropdownOpen(false)}
                >
                  <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => navigate('/profile')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Profile Settings</span>
                  </button>
                  <button
                    onClick={() => navigate('/alerts')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Manage Alerts</span>
                  </button>
                  <div className="my-1 border-t border-white/5" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Routed Content Area — only this div scrolls */}
        <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#0a0b0d]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
