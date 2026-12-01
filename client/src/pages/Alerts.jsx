import React, { useState, useEffect } from 'react'
import {
  Bell,
  Trash2,
  Bookmark
} from 'lucide-react'
import toast from 'react-hot-toast'
import useMarketStore from '../store/marketStore'
import { getAlerts, createAlert, deleteAlert } from '../api/alerts'

export const Alerts = () => {
  const [alerts, setAlerts] = useState([])
  const [newSymbolInput, setNewSymbolInput] = useState('')
  const [alertSymbol, setAlertSymbol] = useState('RELIANCE')
  const [alertType, setAlertType] = useState('price')
  const [operator, setOperator] = useState('gt')
  const [targetValue, setTargetValue] = useState(2800)
  const [notifMethod, setNotifMethod] = useState('push')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { watchlist, quotes, fetchQuote, addToWatchlist, removeFromWatchlist } =
    useMarketStore()

  const loadAlerts = async () => {
    try {
      const data = await getAlerts()
      if (data) setAlerts(data)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadAlerts()
    watchlist.forEach((s) => fetchQuote(s))
  }, [watchlist])

  const handleAddWatchlist = (e) => {
    e.preventDefault()
    if (!newSymbolInput.trim()) return
    const cleanSym = newSymbolInput.toUpperCase().trim()
    addToWatchlist(cleanSym)
    fetchQuote(cleanSym)
    toast.success(`Added ${cleanSym} to watchlist`)
    setNewSymbolInput('')
  }

  const handleCreateAlert = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await createAlert({
        symbol: alertSymbol,
        condition: {
          type: alertType,
          operator,
          value: Number(targetValue)
        },
        notificationMethod: notifMethod
      })
      toast.success(`Alert set for ${alertSymbol}!`)
      loadAlerts()
    } catch (err) {
      toast.error('Failed to create alert')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteAlert = async (id) => {
    try {
      await deleteAlert(id)
      setAlerts((prev) => prev.filter((a) => a._id !== id))
      toast.success('Alert deleted')
    } catch (err) {
      toast.error('Failed to delete alert')
    }
  }

  const activeAlerts = alerts.filter((a) => a.status === 'active')
  const triggeredAlerts = alerts.filter((a) => a.status === 'triggered')

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-white/[0.04]">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Alerts &amp; Watchlist Manager
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure price, RSI, and volume thresholds to trigger instant notifications
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols): Watchlist Manager */}
        <div className="lg:col-span-5 glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Active Watchlist ({watchlist.length})
              </h3>
            </div>
          </div>

          {/* Add Symbol Input */}
          <form onSubmit={handleAddWatchlist} className="flex gap-2">
            <input
              type="text"
              value={newSymbolInput}
              onChange={(e) => setNewSymbolInput(e.target.value)}
              placeholder="Add ticker (e.g. TATASTEEL)..."
              className="flex-1 px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 uppercase font-mono"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-sans shadow-md shadow-emerald-500/20"
            >
              Add
            </button>
          </form>

          {/* Watchlist Items */}
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {watchlist.map((sym) => {
              const quote = quotes[sym] || { price: 2748.50, changePercent: 1.19 }
              const isUp = (quote.changePercent || 0) >= 0

              return (
                <div
                  key={sym}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 transition-colors group"
                >
                  <div>
                    <span className="font-bold text-white font-mono text-xs block">
                      {sym}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">NSE Equity</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="font-bold font-mono text-white text-xs block">
                        ₹{typeof quote.price === 'number' ? quote.price.toFixed(2) : quote.price}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-semibold ${
                          isUp ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isUp ? '+' : ''}{quote.changePercent}%
                      </span>
                    </div>

                    <button
                      onClick={() => removeFromWatchlist(sym)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors rounded-lg hover:bg-white/5"
                      title="Remove ticker"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column (7 cols): Alert Creator & Alerts Table */}
        <div className="lg:col-span-7 space-y-6">
          {/* Create Alert Form */}
          <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-white/5">
              <Bell className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Set Automated Threshold Alert
              </h3>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Symbol */}
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Ticker</label>
                  <select
                    value={alertSymbol}
                    onChange={(e) => setAlertSymbol(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-bold font-mono focus:outline-none"
                  >
                    {watchlist.map((s) => (
                      <option key={s} value={s} className="bg-[#151920]">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Metric Type */}
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Metric</label>
                  <select
                    value={alertType}
                    onChange={(e) => setAlertType(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white focus:outline-none"
                  >
                    <option value="price" className="bg-[#151920]">Price (₹)</option>
                    <option value="rsi" className="bg-[#151920]">RSI (14D)</option>
                    <option value="volume" className="bg-[#151920]">Volume</option>
                  </select>
                </div>

                {/* Operator */}
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Condition</label>
                  <select
                    value={operator}
                    onChange={(e) => setOperator(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white focus:outline-none"
                  >
                    <option value="gt" className="bg-[#151920]">Above (&gt;)</option>
                    <option value="lt" className="bg-[#151920]">Below (&lt;)</option>
                    <option value="cross" className="bg-[#151920]">Crosses</option>
                  </select>
                </div>

                {/* Value */}
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Target</label>
                  <input
                    type="number"
                    step="0.1"
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400">Method:</span>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="notif"
                      checked={notifMethod === 'push'}
                      onChange={() => setNotifMethod('push')}
                      className="accent-emerald-500"
                    />
                    <span className="text-slate-300">Push App</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="notif"
                      checked={notifMethod === 'email'}
                      onChange={() => setNotifMethod('email')}
                      className="accent-emerald-500"
                    />
                    <span className="text-slate-300">Email</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-sans shadow-md shadow-cyan-500/20"
                >
                  Set Alert
                </button>
              </div>
            </form>
          </div>

          {/* Active Alerts Table */}
          <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Active Configured Alerts ({activeAlerts.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 px-3">Symbol</th>
                    <th className="py-2.5 px-3">Condition</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {activeAlerts.map((a) => (
                    <tr key={a._id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 px-3 font-bold font-mono text-white">{a.symbol}</td>
                      <td className="py-2.5 px-3 text-slate-300 font-mono">
                        {a.condition?.type?.toUpperCase()} {a.condition?.operator === 'gt' ? '>' : '<'} {a.condition?.value}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-[9px] font-mono font-semibold text-emerald-400">Active</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-400 capitalize">{a.notificationMethod}</td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => handleDeleteAlert(a._id)}
                          className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Triggered Alerts Log */}
          {triggeredAlerts.length > 0 && (
            <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
              <div className="p-4 border-b border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Recently Triggered Alerts
                </h3>
              </div>
              <div className="p-3 divide-y divide-white/[0.04] text-xs">
                {triggeredAlerts.map((ta) => (
                  <div key={ta._id} className="py-2 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white font-mono mr-2">{ta.symbol}</span>
                      <span className="text-slate-400">
                        Hit threshold {ta.condition?.value}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400">Triggered</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Alerts
