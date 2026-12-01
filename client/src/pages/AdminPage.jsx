import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Server,
  Activity,
  ToggleLeft,
  ToggleRight,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Database,
  Cpu,
  Clock,
  MoreVertical,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminPage = () => {
  // Users state
  const [users, setUsers] = useState([
    { id: 'usr_1', name: 'Sham N', email: 'sham@atms.io', role: 'admin', status: 'Active', lastLogin: 'Today, 09:12 AM' },
    { id: 'usr_2', name: 'Arjun Mehta', email: 'arjun@alphafund.in', role: 'trader', status: 'Active', lastLogin: 'Today, 08:45 AM' },
    { id: 'usr_3', name: 'Priya Sharma', email: 'priya@quantdesk.com', role: 'trader', status: 'Active', lastLogin: 'Yesterday, 03:20 PM' },
    { id: 'usr_4', name: 'Vikram Joshi', email: 'vikram@fintech.io', role: 'trader', status: 'Suspended', lastLogin: 'Oct 12, 11:00 AM' },
    { id: 'usr_5', name: 'Neha Reddy', email: 'neha@algo.org', role: 'trader', status: 'Active', lastLogin: 'Oct 14, 05:15 PM' },
  ]);

  const [userSearch, setUserSearch] = useState('');

  // Feature flags state
  const [features, setFeatures] = useState({
    geminiAiCopilot: true,
    realtimeSocketFeed: true,
    paperTradingSandbox: true,
    cryptoCrossAsset: true,
    advancedOrderTypes: false,
    publicRegistrations: true,
  });

  // Audit Logs state
  const [logs] = useState([
    { id: 'l1', timestamp: '14:28:10', user: 'sham@atms.io', action: 'Config Update', details: 'Increased Redis cache TTL to 300s', status: 'SUCCESS' },
    { id: 'l2', timestamp: '14:15:22', user: 'system_daemon', action: 'Cache Flush', details: 'Auto-purged stale candlestick candles for NIFTY', status: 'SUCCESS' },
    { id: 'l3', timestamp: '13:42:05', user: 'arjun@alphafund.in', action: 'Paper Order', details: 'Placed 100x RELIANCE BUY Limit at ₹3,010', status: 'SUCCESS' },
    { id: 'l4', timestamp: '12:10:40', user: 'vikram@fintech.io', action: 'Auth Failure', details: 'Repeated bad password attempts (Account locked)', status: 'WARNING' },
    { id: 'l5', timestamp: '10:05:18', user: 'system_daemon', action: 'Feed Health Check', details: 'NSE WebSocket heartbeat verified (<12ms latency)', status: 'SUCCESS' },
  ]);

  const [logFilter, setLogFilter] = useState('ALL');

  const toggleFeature = (key) => {
    setFeatures((prev) => {
      const nextVal = !prev[key];
      toast.success(`Feature "${key}" set to ${nextVal ? 'ENABLED' : 'DISABLED'}`);
      return { ...prev, [key]: nextVal };
    });
  };

  const toggleUserStatus = (userId) => {
    setUsers(
      users.map((u) => {
        if (u.id === userId) {
          const next = u.status === 'Active' ? 'Suspended' : 'Active';
          toast.success(`User status changed to ${next}`);
          return { ...u, status: next };
        }
        return u;
      })
    );
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredLogs = logs.filter((l) => {
    if (logFilter === 'ALL') return true;
    return l.status === logFilter;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-accent" />
            <span>Platform Admin Console & Systems Telemetry</span>
          </h1>
          <p className="text-xs text-surface-400">
            System uptime, Redis memory cache, user authorization, and compliance audit trail
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-green">ADMINISTRATOR PRIVILEGES</span>
        </div>
      </div>

      {/* System Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Market Data Feed</span>
            <Activity className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-black text-white mt-1">99.99%</div>
          <span className="text-[11px] text-accent font-semibold">NSE WebSocket Operational (9ms)</span>
        </div>

        <div className="glass-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Redis Cache Status</span>
            <Database className="w-4 h-4 text-primary-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1">94.2% Hit Rate</div>
          <span className="text-[11px] text-surface-400">14.2 MB / 512 MB memory used</span>
        </div>

        <div className="glass-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">AI Reasoning Cluster</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1">Healthy</div>
          <span className="text-[11px] text-purple-400 font-semibold">Gemini 1.5 Pro & FinGPT online</span>
        </div>

        <div className="glass-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">System Uptime</span>
            <Clock className="w-4 h-4 text-warning" />
          </div>
          <div className="text-2xl font-black text-white mt-1">42d 18h</div>
          <span className="text-[11px] text-surface-400">Zero unhandled process crashes</span>
        </div>
      </div>

      {/* Feature Flags Grid */}
      <div className="glass-card space-y-4">
        <div className="pb-3 border-b border-surface-800 flex items-center justify-between">
          <h3 className="font-bold text-white text-base">Global Dynamic Feature Flags</h3>
          <span className="text-xs text-surface-400">Hot toggle without redeployment</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(features).map(([key, enabled]) => (
            <div
              key={key}
              onClick={() => toggleFeature(key)}
              className="p-3.5 rounded-xl bg-surface-950/80 border border-surface-800 hover:border-surface-700 cursor-pointer transition-all flex items-center justify-between"
            >
              <div>
                <span className="font-bold text-white text-xs block">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                </span>
                <span className="text-[10px] text-surface-400">
                  {enabled ? 'Active for all traders' : 'Disabled platform-wide'}
                </span>
              </div>
              <div>
                {enabled ? (
                  <ToggleRight className="w-6 h-6 text-accent" />
                ) : (
                  <ToggleLeft className="w-6 h-6 text-surface-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User Management Table */}
      <div className="glass-card overflow-hidden space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-surface-800">
          <div>
            <h3 className="font-bold text-white text-base">User Directory & Roles</h3>
            <p className="text-xs text-surface-400">Manage authorization, ban accounts, or promote administrators</p>
          </div>

          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full bg-surface-950 border border-surface-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-surface-500 focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-surface-800 text-surface-400 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">Trader Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Last Active</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800/60">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-surface-800/30">
                  <td className="py-2.5 px-3 font-bold text-white">{u.name}</td>
                  <td className="py-2.5 px-3 text-surface-300">{u.email}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        u.role === 'admin'
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          : 'bg-surface-800 text-surface-300'
                      }`}
                    >
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={u.status === 'Active' ? 'badge-green' : 'badge-red'}>
                      {u.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-surface-400">{u.lastLogin}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => toggleUserStatus(u.id)}
                      className="px-2 py-1 rounded bg-surface-800 hover:bg-surface-700 text-surface-200 text-[11px] font-semibold transition-colors"
                    >
                      {u.status === 'Active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compliance Audit Log Viewer */}
      <div className="glass-card space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-surface-800">
          <div>
            <h3 className="font-bold text-white text-base">Security Audit Event Stream</h3>
            <p className="text-xs text-surface-400">Immutable ledger of administrative actions and security alerts</p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              className="bg-surface-950 border border-surface-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-accent"
            >
              <option value="ALL">All Event Severities</option>
              <option value="SUCCESS">Success Only</option>
              <option value="WARNING">Warning / Alert</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-surface-800/60 text-xs">
          {filteredLogs.map((log) => (
            <div key={log.id} className="py-2 flex items-center justify-between gap-3 text-surface-300">
              <div className="flex items-center gap-3">
                <span className="font-mono text-surface-500 text-[11px]">{log.timestamp}</span>
                <span className="font-semibold text-white">{log.user}</span>
                <span className="badge-neutral text-[10px]">{log.action}</span>
                <span className="text-surface-300 text-xs truncate max-w-sm">{log.details}</span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  log.status === 'SUCCESS' ? 'badge-green' : 'badge-red'
                }`}
              >
                {log.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
