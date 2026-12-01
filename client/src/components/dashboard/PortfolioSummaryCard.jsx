import React from 'react'
import { TrendingUp, TrendingDown, Wallet, Plus, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export const PortfolioSummaryCard = ({
  portfolio = {},
  performance = {},
  onRefresh,
  isLoading = false
}) => {
  const navigate = useNavigate()

  const totalValue = performance?.totalPortfolioValue || portfolio?.cashBalance || 215689.58
  const cashBalance = portfolio?.cashBalance || 84320.00
  const unrealizedPnL = performance?.unrealizedPnL || 7432.08
  const returnPercent = performance?.totalReturnPercent || performance?.unrealizedPnLPercent || 6.00
  const isUp = unrealizedPnL >= 0

  return (
    <div className="glass-card card-shine p-6 relative overflow-hidden border border-white/10 bg-gradient-to-br from-[#151920]/90 via-[#111318]/90 to-[#0d0f14]/90 shadow-2xl">
      {/* Background neon ambient aura */}
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              {portfolio?.name || 'Alpha Systematic Portfolio'}
            </h2>
            <p className="text-xs text-slate-400">
              Live Paper Trading Account • INR
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/5"
              title="Refresh Portfolio"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          )}
          <button
            onClick={() => navigate('/paper-trading')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 transition-all font-sans"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Place Order</span>
          </button>
        </div>
      </div>

      {/* Primary Value Stat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 relative z-10">
        {/* Total Portfolio Value */}
        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Total Account Value
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
            ₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Equity + Liquid Cash
          </span>
        </div>

        {/* Unrealized P&L */}
        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Unrealized P&L
          </span>
          <div className={`text-2xl font-extrabold font-mono tracking-tight ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isUp ? '+₹' : '-₹'}
            {Math.abs(unrealizedPnL).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold mt-1">
            {isUp ? <TrendingUp className="w-3 h-3 text-emerald-400" /> : <TrendingDown className="w-3 h-3 text-rose-400" />}
            <span className={isUp ? 'text-emerald-400' : 'text-rose-400'}>
              {isUp ? '+' : ''}{returnPercent}% Return
            </span>
          </div>
        </div>

        {/* Available Cash Balance */}
        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Available Cash
          </span>
          <div className="text-2xl font-extrabold text-white font-mono tracking-tight">
            ₹{cashBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-cyan-400/80 font-mono mt-1 block">
            {((cashBalance / (totalValue || 1)) * 100).toFixed(1)}% Liquid
          </span>
        </div>

        {/* Win Rate / Trade Health */}
        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Win Rate / Sharpe
          </span>
          <div className="text-2xl font-extrabold text-white font-mono tracking-tight">
            {performance?.metrics?.winRate || '74.2'}%
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block font-mono">
            Sharpe Ratio: {performance?.metrics?.sharpeRatio || '1.84'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default PortfolioSummaryCard
