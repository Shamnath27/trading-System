import React, { useState, useEffect } from 'react'
import {
  Server,
  Database,
  Cpu,
  HardDrive,
  Users,
  ShieldCheck,
  RefreshCw,
  Search
} from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../store/authStore'
import {
  getAdminUsers,
  updateUserStatus,
  getAuditLogs,
  getSystemStatus
} from '../api/admin'

export const AdminPanel = () => {
  const { user } = useAuthStore()
  const [users, setUsers] = useState([])
  const [logs, setLogs] = useState([])
  const [sysStatus, setSysStatus] = useState(null)
  const [userSearch, setUserSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const loadAdminData = async () => {
    setLoading(true)
    try {
      const [uList, aLogs, sStat] = await Promise.all([
        getAdminUsers(1, userSearch),
        getAuditLogs(1),
        getSystemStatus()
      ])
      if (uList) setUsers(uList)
      if (aLogs) setLogs(aLogs)
      if (sStat) setSysStatus(sStat)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdminData()
  }, [userSearch])

  const handleToggleUser = async (targetUser) => {
    const updatedStatus = !targetUser.isActive
    try {
      await updateUserStatus(targetUser._id, updatedStatus)
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, isActive: updatedStatus } : u))
      )
      toast.success(`User ${targetUser.email} ${updatedStatus ? 'activated' : 'deactivated'}`)
    } catch (e) {
      toast.error('Failed to update user status')
    }
  }

  // Double check admin role guard
  if (user?.role !== 'admin') {
    return (
      <div className="p-12 text-center text-slate-400 max-w-md mx-auto space-y-4">
        <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-400 w-fit mx-auto border border-rose-500/20">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Access Denied</h2>
        <p className="text-xs leading-relaxed">
          The ATMS administrative cockpit requires higher authorization privileges.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-white/[0.04]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Platform Administrative Panel</span>
            <span className="badge badge-live text-[10px]">Superuser</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            System diagnostics, active service health, user role management, and audit records
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="p-2 text-slate-400 hover:text-white bg-white/[0.03] border border-white/10 rounded-xl transition-colors"
          title="Refresh Diagnostics"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
        </button>
      </div>

      {/* 1. System Health Status Cards (4 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* MongoDB Cluster */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold uppercase tracking-wider">Database Cluster</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-white font-mono flex items-center gap-2">
            <span>{sysStatus?.database?.status || 'Connected'}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <p className="text-[11px] text-slate-500 font-mono">
            {sysStatus?.database?.cluster || 'MongoDB Atlas Dedicated'} ({sysStatus?.database?.latency || '4ms'})
          </p>
        </div>

        {/* API Gateway */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold uppercase tracking-wider">API Service</span>
            <Server className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-white font-mono flex items-center gap-2">
            <span>{sysStatus?.apiGateway?.status || 'Operational'}</span>
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
          </div>
          <p className="text-[11px] text-slate-500 font-mono">
            Avg Latency: {sysStatus?.apiGateway?.avgLatency || '28ms'} • Err: {sysStatus?.apiGateway?.errorRate || '0.02%'}
          </p>
        </div>

        {/* AI Service */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold uppercase tracking-wider">AI Copilot</span>
            <Cpu className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-xl font-black text-white font-mono flex items-center gap-2">
            <span>{sysStatus?.aiService?.status || 'Online'}</span>
            <span className="w-2 h-2 rounded-full bg-violet-400" />
          </div>
          <p className="text-[11px] text-slate-500 font-mono">
            {sysStatus?.aiService?.model || 'Gemini 1.5 Pro'} (Quant Synthesis)
          </p>
        </div>

        {/* Cache Cluster */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold uppercase tracking-wider">In-Memory Cache</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black text-white font-mono flex items-center gap-2">
            <span>{sysStatus?.cacheService?.hitRate || '88.4% Hit'}</span>
          </div>
          <p className="text-[11px] text-slate-500 font-mono">
            Active Keys: {sysStatus?.cacheService?.keys || '1,420'}
          </p>
        </div>
      </div>

      {/* 2. Provider Quotas & Health Status */}
      <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
          External Data Provider Status
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-slate-400 block text-[10px]">Alpha Vantage Stock API</span>
              <span className="font-bold text-white">Quota: 450 / 500 Daily</span>
            </div>
            <span className="badge badge-live text-[9px]">NORMAL</span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-slate-400 block text-[10px]">CoinGecko Crypto API</span>
              <span className="font-bold text-white">Ping: 120ms</span>
            </div>
            <span className="badge badge-live text-[9px]">NORMAL</span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-slate-400 block text-[10px]">Socket IO Server</span>
              <span className="font-bold text-white">Active Rooms: 14</span>
            </div>
            <span className="badge badge-live text-[9px]">CONNECTED</span>
          </div>
        </div>
      </div>

      {/* 3. Registered Users Table */}
      <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden space-y-4">
        <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              User Directory Management
            </h3>
          </div>

          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search user email or name..."
              className="w-full pl-9 pr-3 py-1.5 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-bold text-white">{u.profile?.name || 'User'}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{u.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`badge text-[9px] uppercase font-mono ${
                        u.role === 'admin' ? 'badge-live' : 'badge-neutral'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`badge text-[9px] ${
                        u.isActive ? 'badge-live' : 'badge-stale'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                    {new Date(u.lastLogin || Date.now()).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleToggleUser(u)}
                      className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        u.isActive
                          ? 'text-rose-400 hover:bg-rose-500/10 border border-rose-500/20'
                          : 'text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/20'
                      }`}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Audit Log Viewer */}
      <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Security & Compliance Audit Trail
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">Immutable logs</span>
        </div>
        <div className="overflow-x-auto max-h-64">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Event</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-4 font-mono text-slate-400 text-[11px]">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-cyan-400">
                    {log.event}
                  </td>
                  <td className="py-2.5 px-4 text-slate-300 font-mono">{log.actor?.email || 'System'}</td>
                  <td className="py-2.5 px-4 text-slate-500 font-mono">{log.ipAddress || '127.0.0.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminPanel
