import React from 'react'
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export const TopMoversSection = ({ topMovers = { gainers: [], losers: [] } }) => {
  const navigate = useNavigate()
  const gainers = topMovers?.gainers?.slice(0, 3) || []
  const losers = topMovers?.losers?.slice(0, 3) || []

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Top Gainers Column */}
      <div className="glass-card p-4 border border-emerald-500/20 bg-[#151920]/70">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Top Gainers
            </h3>
          </div>
          <button
            onClick={() => navigate('/market')}
            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 font-medium"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-2">
          {gainers.map((stock) => (
            <div
              key={stock.symbol}
              onClick={() => navigate(`/analysis/${stock.symbol}`)}
              className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] cursor-pointer transition-colors border border-transparent hover:border-white/5 group"
            >
              <div>
                <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                  {stock.symbol}
                </p>
                <p className="text-[11px] text-slate-400 truncate max-w-[130px]">
                  {stock.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono font-bold text-slate-200">
                  ₹{stock.price?.toFixed(2)}
                </p>
                <span className="text-[10px] font-mono font-semibold text-emerald-400 mt-0.5 block">
                  +{stock.changePercent}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Losers Column */}
      <div className="glass-card p-4 border border-rose-500/20 bg-[#151920]/70">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400">
              <TrendingDown className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Top Losers
            </h3>
          </div>
          <button
            onClick={() => navigate('/market')}
            className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-0.5 font-medium"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-2">
          {losers.map((stock) => (
            <div
              key={stock.symbol}
              onClick={() => navigate(`/analysis/${stock.symbol}`)}
              className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] cursor-pointer transition-colors border border-transparent hover:border-white/5 group"
            >
              <div>
                <p className="text-xs font-bold text-white group-hover:text-rose-400 transition-colors">
                  {stock.symbol}
                </p>
                <p className="text-[11px] text-slate-400 truncate max-w-[130px]">
                  {stock.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono font-bold text-slate-200">
                  ₹{stock.price?.toFixed(2)}
                </p>
                <span className="text-[10px] font-mono font-semibold text-rose-400 mt-0.5 block">
                  {stock.changePercent}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TopMoversSection
