import React, { useState } from 'react'
import {
  User,
  Key,
  Palette,
  CheckCircle2,
  Clock,
  Laptop
} from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../store/authStore'
import api from '../api/axios'

export const Profile = () => {
  const { user, updateProfile } = useAuthStore()

  // Profile Form — server returns user.name directly; DEMO user has user.profile.name
  const [name, setName] = useState(user?.name || user?.profile?.name || '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || user?.profile?.avatar || '')

  // Preferences
  const [theme, setTheme] = useState(user?.preferences?.theme || 'dark')
  const [currency, setCurrency] = useState(user?.preferences?.defaultCurrency || 'INR')
  const [notifications, setNotifications] = useState(user?.preferences?.notifications ?? true)

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  const userInitials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AI'

  const handleSaveProfile = (e) => {
    e.preventDefault()
    updateProfile({ name, avatar: avatarUrl })
    toast.success('Profile details updated successfully')
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setPasswordLoading(true)
    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      })
      toast.success('Password updated successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed')
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-white/[0.04]">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Account Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your trader profile, platform preferences, and security credentials
        </p>
      </div>

      {/* 1. Profile Overview Card */}
      <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/20">
            {userInitials}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-white">{name || 'Alex Vance'}</h2>
              <span className="text-[10px] text-slate-400 font-mono uppercase">
                {user?.role || 'Paper Trader'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">{user?.email}</p>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              <span>
                Member since:{' '}
                {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric'
                })}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
          <CheckCircle2 className="w-4 h-4" />
          <span>Paper Capital Authorized: ₹100,000</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* 2. Edit Profile Form */}
        <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/5">
            <User className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Personal Information
            </h3>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Avatar Image URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-sans shadow-md shadow-emerald-500/20"
              >
                Save Details
              </button>
            </div>
          </form>
        </div>

        {/* 3. Preferences */}
        <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/5">
            <Palette className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Platform Preferences
            </h3>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Theme Variant</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white focus:outline-none"
              >
                <option value="dark" className="bg-[#151920]">Dark Obsidian (#0a0b0d)</option>
                <option value="darker" className="bg-[#151920]">Deep Midnight (#050608)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Base Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white focus:outline-none"
              >
                <option value="INR" className="bg-[#151920]">INR (₹ - Indian Rupee)</option>
                <option value="USD" className="bg-[#151920]">USD ($ - United States Dollar)</option>
              </select>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="font-semibold text-slate-300">Push Notifications & Market Alerts</span>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                className="accent-emerald-500 w-4 h-4 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* 4. Security: Change Password */}
        <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/5">
            <Key className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Security & Credentials
            </h3>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">New Password (min 8)</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono focus:outline-none"
                required
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={passwordLoading}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 font-sans shadow-md"
              >
                {passwordLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>

        {/* 5. Session Info */}
        <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4 text-xs">
          <div className="flex items-center gap-2 pb-3 border-b border-white/5">
            <Laptop className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Session Diagnostics
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-slate-400">Current Device</span>
              <span className="font-mono text-white font-semibold">Web Browser (Windows 11)</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-slate-400">IP Location</span>
              <span className="font-mono text-emerald-400 font-semibold">127.0.0.1 (Local Node)</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-slate-400">Socket Protocol</span>
              <span className="font-mono text-white">WebSocket WSS / Fallback Polling</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
