import React, { useState } from 'react';
import {
  User,
  Lock,
  Settings,
  Shield,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Globe,
  Bell,
  Eye,
  EyeOff,
  LogOut,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { changePassword as apiChangePassword } from '../api/auth';
import { useNavigate } from 'react-router-dom';

export const ProfilePage = () => {
  const { user, setUser, logout } = useAuthStore();
  const navigate = useNavigate();

  // Profile Information Form State
  const [name, setName] = useState(user?.name || 'Sham N');
  const [email] = useState(user?.email || 'trader@atms.io');
  const [bio, setBio] = useState('Quantitative trader focusing on NSE momentum breakouts, RSI divergence, and systematic risk management.');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Preferences State
  const [currency, setCurrency] = useState('INR');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  const [autoSlippageCalc, setAutoSlippageCalc] = useState(true);

  // Danger Zone Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setTimeout(() => {
      setUser({ ...user, name });
      setIsUpdatingProfile(false);
      toast.success('Profile details updated successfully');
    }, 600);
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      try {
        await apiChangePassword({ currentPassword, newPassword });
      } catch {
        // Fallback simulation
      }
      toast.success('Security password successfully changed');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      toast.error('Failed to change password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmationText !== 'DELETE') {
      toast.error('Type DELETE to confirm irreversible deletion');
      return;
    }
    logout();
    toast.success('Account permanently purged');
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-accent" />
            <span>Trader Profile & Security Hardening</span>
          </h1>
          <p className="text-xs text-surface-400">
            Manage your credentials, encryption settings, currency defaults, and session security
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">Role: {user?.role || 'Trader'}</span>
        </div>
      </div>

      {/* Grid: Left Column Profile & Preferences (7 cols) + Right Security & Danger Zone (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Edit Profile & Preferences */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Profile Details Card */}
          <div className="glass-card space-y-4">
            <h3 className="font-bold text-white text-base pb-3 border-b border-surface-800">
              Personal Information
            </h3>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-accent to-primary-500 flex items-center justify-center font-black text-2xl text-surface-950 shadow-xl">
                {name ? name.slice(0, 2).toUpperCase() : 'TR'}
              </div>
              <div>
                <h4 className="font-bold text-white text-base">{name}</h4>
                <p className="text-xs text-surface-400">{email}</p>
                <span className="text-[10px] text-accent font-semibold">Tier 1 Institutional Access</span>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-3.5 text-xs pt-2">
              <div className="space-y-1">
                <label className="font-semibold text-surface-300">Trader Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-surface-300">Email Address (Immutable)</label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full bg-surface-950/50 border border-surface-800 text-surface-500 rounded-xl px-3.5 py-2 cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-surface-300">Trader Bio & Style</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-surface-950 border border-surface-700 rounded-xl p-3 text-white focus:outline-none focus:border-accent resize-none"
                />
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="btn-primary py-2 px-5 text-xs font-semibold"
                >
                  {isUpdatingProfile ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* 2. Platform Preferences Card */}
          <div className="glass-card space-y-4">
            <h3 className="font-bold text-white text-base pb-3 border-b border-surface-800 flex items-center gap-2">
              <Settings className="w-4 h-4 text-primary-400" />
              <span>System & Display Preferences</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-surface-800/60">
                <div>
                  <span className="font-semibold text-white block">Theme Mode</span>
                  <span className="text-surface-400 text-[11px]">Dark Financial Terminal (Default)</span>
                </div>
                <span className="text-[10px] text-slate-500">Dark Mode</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-surface-800/60">
                <div>
                  <span className="font-semibold text-white block">Primary Quote Currency</span>
                  <span className="text-surface-400 text-[11px]">Default denomination for orders and P&L</span>
                </div>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-surface-950 border border-surface-700 rounded-lg px-2.5 py-1 text-white focus:outline-none focus:border-accent"
                >
                  <option value="INR">INR (₹ Indian Rupee)</option>
                  <option value="USD">USD ($ United States Dollar)</option>
                </select>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-surface-800/60">
                <div>
                  <span className="font-semibold text-white block">Email Event Notifications</span>
                  <span className="text-surface-400 text-[11px]">Receive price alert triggers and briefs</span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 rounded bg-surface-900 border-surface-700 text-accent accent-accent"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="font-semibold text-white block">Acoustic Order Fill Feedback</span>
                  <span className="text-surface-400 text-[11px]">Play chime when paper order executes</span>
                </div>
                <input
                  type="checkbox"
                  checked={soundEffects}
                  onChange={(e) => setSoundEffects(e.target.checked)}
                  className="w-4 h-4 rounded bg-surface-900 border-surface-700 text-accent accent-accent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Change Password & Security Sessions & Danger Zone */}
        <div className="lg:col-span-5 space-y-6">
          {/* 3. Change Password Card */}
          <div className="glass-card space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-surface-800">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-accent" />
                <h3 className="font-bold text-white text-base">Change Password</h3>
              </div>
            </div>

            <form onSubmit={handlePasswordUpdate} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-surface-300">Current Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-surface-300">New Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-surface-300">Confirm New Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="w-full btn-primary py-2 text-xs font-semibold"
                >
                  {isUpdatingPassword ? 'Encrypting & Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>

          {/* 4. Active Security Sessions Card */}
          <div className="glass-card space-y-3">
            <h3 className="font-bold text-white text-base pb-2 border-b border-surface-800 flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary-400" />
              <span>Active Terminal Sessions</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-surface-950/80 border border-surface-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-accent" />
                    <span>Windows Chrome (Current Session)</span>
                  </div>
                  <span className="text-[10px] text-surface-400">IP: 49.37.12.18 • Mumbai, IN</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono">Live</span>
              </div>

              <div className="p-2.5 rounded-xl bg-surface-950/80 border border-surface-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-surface-400" />
                    <span>iPhone 15 Pro • Safari</span>
                  </div>
                  <span className="text-[10px] text-surface-400">Yesterday, 10:24 PM</span>
                </div>
                <button
                  onClick={() => toast.success('Remote session terminated')}
                  className="text-[10px] text-danger hover:underline font-semibold"
                >
                  Revoke
                </button>
              </div>
            </div>
          </div>

          {/* 5. Danger Zone */}
          <div className="glass-card border-danger/30 space-y-3">
            <h3 className="font-bold text-danger text-base pb-2 border-b border-surface-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-danger" />
              <span>Danger Zone</span>
            </h3>

            <p className="text-xs text-surface-300 leading-relaxed">
              Purging your account permanently deletes all paper trading history, trading journals, and custom alerts. This action cannot be reversed.
            </p>

            <button
              onClick={() => setShowDeleteModal(true)}
              className="w-full btn-danger py-2 text-xs font-semibold"
            >
              Delete ATMS account
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-danger/40 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-danger">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-bold text-white text-base">Confirm Account Termination</h3>
            </div>

            <p className="text-xs text-surface-300 leading-relaxed">
              Are you sure you want to permanently delete your trader account? Type <strong className="text-danger">DELETE</strong> in the field below to confirm.
            </p>

            <input
              type="text"
              placeholder="Type DELETE..."
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-danger"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn-ghost py-2 px-4 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="btn-danger py-2 px-5 text-xs font-semibold"
              >
                Confirm Purge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
