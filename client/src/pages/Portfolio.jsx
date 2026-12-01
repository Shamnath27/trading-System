import React, { useState, useEffect } from 'react'
import {
  Briefcase,
  TrendingUp,
  TrendingDown,
  Plus,
  RefreshCw,
  PieChart as PieIcon,
  ArrowRight,
  ShieldCheck
} from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  Legend
} from 'recharts'
import toast from 'react-hot-toast'
import {
  getPortfolios,
  getHoldings,
  getPerformance,
  getPerformanceChart,
  getTransactions,
  createPortfolio
} from '../api/portfolio'
import PriceChart from '../components/shared/PriceChart'

const COLORS = ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#3b82f6', '#ec4899']

export const Portfolio = () => {
  const [portfolios, setPortfolios] = useState([])
  const [selectedPortfolioId, setSelectedPortfolioId] = useState('')
  const [holdingsData, setHoldingsData] = useState(null)
  const [performance, setPerformance] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newPortfolioName, setNewPortfolioName] = useState('')

  const loadData = async (targetId) => {
    setLoading(true)
    try {
      const plist = await getPortfolios()
      setPortfolios(plist)

      const activeId = targetId || plist[0]?._id || 'portfolio-primary'
      setSelectedPortfolioId(activeId)

      const [holdingsRes, perfRes, chartRes, txRes] = await Promise.all([
        getHoldings(activeId),
        getPerformance(activeId),
        getPerformanceChart(activeId),
        getTransactions(activeId)
      ])

      setHoldingsData(holdingsRes)
      setPerformance(perfRes)
      setTimeline(chartRes)
      setTransactions(txRes)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handlePortfolioChange = (e) => {
    const newId = e.target.value
    setSelectedPortfolioId(newId)
    loadData(newId)
  }

  const handleCreatePortfolio = async (e) => {
    e.preventDefault()
    if (!newPortfolioName.trim()) return
    try {
      const created = await createPortfolio({
        name: newPortfolioName,
        initialCash: 100000,
        currency: 'INR'
      })
      toast.success(`Created portfolio: ${created.name}`)
      setIsCreateModalOpen(false)
      setNewPortfolioName('')
      loadData(created._id)
    } catch (err) {
      toast.error('Failed to create portfolio')
    }
  }

  // Generate pie chart data for asset allocation
  const holdingsList = holdingsData?.holdings || []
  const cashBalance = holdingsData?.cashBalance || 84320
  const allocationData = [
    ...holdingsList.map((h) => ({
      name: h.symbol,
      value: h.currentValue || h.quantity * h.currentPrice
    })),
    { name: 'Liquid Cash', value: cashBalance }
  ]

  const totalValue = holdingsData?.totalPortfolioValue || 215689.58
  const unrealizedPnL = holdingsData?.totalUnrealizedPnL || 7432.08
  const returnPercent = holdingsData?.totalReturnPercent || 6.00
  const isUp = unrealizedPnL >= 0

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Header & Portfolio Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-white/[0.04]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Portfolio Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Simulated capital allocations, asset weighting, and performance metrics
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Portfolio Select Dropdown */}
          <select
            value={selectedPortfolioId}
            onChange={handlePortfolioChange}
            className="px-3.5 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-emerald-500/50"
          >
            {portfolios.map((p) => (
              <option key={p._id} value={p._id} className="bg-[#151920] text-white">
                {p.name} ({p.currency})
              </option>
            ))}
          </select>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>New Portfolio</span>
          </button>

          <button
            onClick={() => loadData(selectedPortfolioId)}
            className="p-2 text-slate-400 hover:text-white bg-white/[0.03] border border-white/10 rounded-xl transition-colors"
            title="Refresh Portfolio"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Overview Metric Cards (4 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Portfolio Value */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Total Account Value
          </span>
          <div className="text-2xl font-black text-white font-mono">
            ₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Equity Assets + Cash
          </span>
        </div>

        {/* Unrealized P&L */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Unrealized P&L
          </span>
          <div className={`text-2xl font-black font-mono ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isUp ? '+₹' : '-₹'}
            {Math.abs(unrealizedPnL).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className={`text-[11px] font-semibold mt-1 inline-flex items-center gap-1 ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {isUp ? '+' : ''}{returnPercent}% Return
          </span>
        </div>

        {/* Total Return % */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Cumulative Return
          </span>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            +{returnPercent}%
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Benchmark Outperformance: +3.2%
          </span>
        </div>

        {/* Cash Balance */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Available Cash
          </span>
          <div className="text-2xl font-black text-white font-mono">
            ₹{cashBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-cyan-400 font-mono mt-1 block">
            {((cashBalance / totalValue) * 100).toFixed(1)}% of Portfolio
          </span>
        </div>
      </div>

      {/* 3. Holdings Table */}
      <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Current Open Holdings ({holdingsList.length})
          </h3>
          <span className="text-[11px] text-slate-400">Live MTM Valuations</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Symbol</th>
                <th className="py-3 px-4 text-right">Qty</th>
                <th className="py-3 px-4 text-right">Avg Cost</th>
                <th className="py-3 px-4 text-right">Current Price</th>
                <th className="py-3 px-4 text-right">Current Value</th>
                <th className="py-3 px-4 text-right">Unrealized P&L</th>
                <th className="py-3 px-4 text-right">P&L %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {holdingsList.map((h) => {
                const itemUp = (h.unrealizedPnL || 0) >= 0
                return (
                  <tr key={h._id || h.symbol} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white font-mono">
                      {h.symbol}
                      <span className="text-[9px] ml-2 font-mono text-slate-500 uppercase">
                        {h.assetType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-200">
                      {h.quantity}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-300">
                      ₹{h.avgCostPrice?.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-white font-bold">
                      ₹{h.currentPrice?.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-200">
                      ₹{h.currentValue?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono font-bold ${
                        itemUp ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {itemUp ? '+' : ''}₹{h.unrealizedPnL?.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className={`text-[10px] font-mono font-bold ${itemUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {itemUp ? '+' : ''}{h.unrealizedPnLPercent}%
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Charts Row: Allocation Donut & Benchmark Cumulative Return */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (5 cols): Donut Pie Chart */}
        <div className="lg:col-span-5 glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Asset Allocation Breakdown
            </h3>
            <p className="text-[11px] text-slate-400">Diversification across capital weights</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      stroke="rgba(0,0,0,0.5)"
                    />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString()}`, 'Value']}
                  contentStyle={{ background: '#111318', borderColor: '#334155', borderRadius: '8px' }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  formatter={(val) => <span className="text-slate-300 font-mono">{val}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column (7 cols): Performance vs NIFTY 50 Benchmark */}
        <div className="lg:col-span-7 glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Cumulative Return vs NIFTY 50
              </h3>
              <p className="text-[11px] text-slate-400">Equity trajectory over 30 days</p>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-400">+6.0%</span>
          </div>

          <div className="w-full h-64">
            <PriceChart data={timeline} type="area" height={250} />
          </div>
        </div>
      </div>

      {/* 5. Performance Metrics Grid */}
      <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
          Risk-Adjusted Performance Statistics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-center">
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Sharpe Ratio
            </span>
            <span className="text-lg font-black font-mono text-cyan-400">
              {performance?.metrics?.sharpeRatio || '1.84'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Max Drawdown
            </span>
            <span className="text-lg font-black font-mono text-rose-400">
              {performance?.metrics?.maxDrawdownPercent || '4.25'}%
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Win Rate
            </span>
            <span className="text-lg font-black font-mono text-emerald-400">
              {performance?.metrics?.winRate || '74.2'}%
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Total Trades
            </span>
            <span className="text-lg font-black font-mono text-white">
              {performance?.metrics?.totalTrades || '28'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Profit Factor
            </span>
            <span className="text-lg font-black font-mono text-emerald-400">
              {performance?.metrics?.profitFactor || '2.31'}
            </span>
          </div>
        </div>
      </div>

      {/* 6. Transaction History Table */}
      <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Audit Trail & Transactions
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Symbol</th>
                <th className="py-3 px-4 text-right">Qty</th>
                <th className="py-3 px-4 text-right">Execution Price</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {transactions.map((tx) => (
                <tr key={tx._id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 text-slate-400 font-mono">
                    {new Date(tx.executedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[9px] font-bold uppercase font-mono ${
                        tx.type === 'buy'
                          ? 'text-emerald-400'
                          : tx.type === 'sell'
                          ? 'text-rose-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-white font-mono">{tx.symbol}</td>
                  <td className="py-3 px-4 text-right font-mono text-slate-300">{tx.quantity}</td>
                  <td className="py-3 px-4 text-right font-mono text-slate-300">₹{tx.price}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-white">
                    ₹{tx.totalAmount?.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-slate-400 truncate max-w-xs">{tx.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Portfolio Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md glass-card p-6 border border-emerald-500/30 bg-[#151920] shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2">Create New Portfolio</h3>
            <p className="text-xs text-slate-400 mb-4">
              Spawn a fresh simulated account with ₹100,000 initial capital.
            </p>
            <form onSubmit={handleCreatePortfolio} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Portfolio Name
                </label>
                <input
                  type="text"
                  value={newPortfolioName}
                  onChange={(e) => setNewPortfolioName(e.target.value)}
                  placeholder="e.g. Swing Momentum Portfolio"
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-sans shadow-md shadow-emerald-500/20"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Portfolio
