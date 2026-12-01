import React, { useState } from 'react'
import {
  Sliders,
  Info,
  Scale,
  Gauge
} from 'lucide-react'
import Disclaimer from '../components/shared/Disclaimer'

export const RiskManagement = () => {
  // Position Size Calculator State
  const [accountSize, setAccountSize] = useState(100000)
  const [riskPercent, setRiskPercent] = useState(1.5)
  const [entryPrice, setEntryPrice] = useState(2748)
  const [stopLossPrice, setStopLossPrice] = useState(2700)

  // Risk-to-Reward Calculator State
  const [rrEntry, setRrEntry] = useState(2748)
  const [rrStop, setRrStop] = useState(2710)
  const [rrTarget, setRrTarget] = useState(2840)

  // Position Sizing Calculations
  const riskAmount = (accountSize * riskPercent) / 100
  const perShareRisk = Math.abs(entryPrice - stopLossPrice) || 1
  const recommendedQty = Math.floor(riskAmount / perShareRisk)
  const positionValue = recommendedQty * entryPrice

  // Risk-to-Reward Calculations
  const riskPerShare = Math.abs(rrEntry - rrStop) || 1
  const rewardPerShare = Math.abs(rrTarget - rrEntry) || 1
  const rrRatio = (rewardPerShare / riskPerShare).toFixed(2)
  const isHealthyRR = Number(rrRatio) >= 2.0

  // INDIA VIX status gauge interpretation
  const vixValue = 13.85
  let vixLabel = 'Low Volatility (Complacent/Bullish)'
  let vixColorClass = 'text-emerald-400'
  if (vixValue > 35) {
    vixLabel = 'Extreme Panic (Market Crisis)'
    vixColorClass = 'text-rose-400'
  } else if (vixValue > 25) {
    vixLabel = 'High Volatility (Hedging Demand)'
    vixColorClass = 'text-rose-400'
  } else if (vixValue >= 15) {
    vixLabel = 'Normal Volatility (Balanced Environment)'
    vixColorClass = 'text-amber-400'
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-white/[0.04]">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Risk Management &amp; Capital Preservation
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Mathematical position sizing, risk-to-reward gating, and macroeconomic volatility safeguards
        </p>
      </div>

      {/* Grid: Position Size Calculator & R:R Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Position Size Calculator */}
        <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Position Size Calculator
              </h2>
              <p className="text-[11px] text-slate-400">Fixed percentage capital risk model</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Account Size */}
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Account Equity (₹)
              </label>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* Risk % Slider */}
            <div>
              <div className="flex justify-between items-center mb-1 font-semibold text-slate-300">
                <span>Risk per Trade</span>
                <span className="text-emerald-400 font-mono font-bold">{riskPercent}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.1"
                value={riskPercent}
                onChange={(e) => setRiskPercent(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-0.5">
                <span>0.5% (Conservative)</span>
                <span>2.0% (Standard)</span>
                <span>5.0% (Aggressive)</span>
              </div>
            </div>

            {/* Entry & Stop Loss */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Entry Price (₹)
                </label>
                <input
                  type="number"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Stop Loss Price (₹)
                </label>
                <input
                  type="number"
                  value={stopLossPrice}
                  onChange={(e) => setStopLossPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none"
                />
              </div>
            </div>

            {/* Computed Calculation Box */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2.5 font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Max Allowable Loss:</span>
                <span className="text-rose-400 font-bold">
                  ₹{riskAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Risk per Share:</span>
                <span className="text-white">₹{perShareRisk.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-white pt-2 border-t border-white/5 text-sm">
                <span>Recommended Quantity:</span>
                <span className="text-emerald-400">{recommendedQty} shares</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Total Position Value:</span>
                <span className="text-white font-bold">
                  ₹{positionValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Risk-to-Reward Calculator */}
        <div className="glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Risk-to-Reward Calculator
              </h2>
              <p className="text-[11px] text-slate-400">Target potential vs downside exposure</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Entry (₹)
                </label>
                <input
                  type="number"
                  value={rrEntry}
                  onChange={(e) => setRrEntry(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Stop Loss (₹)
                </label>
                <input
                  type="number"
                  value={rrStop}
                  onChange={(e) => setRrStop(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Target (₹)
                </label>
                <input
                  type="number"
                  value={rrTarget}
                  onChange={(e) => setRrTarget(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none"
                />
              </div>
            </div>

            {/* Visual Bar Ratio */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Calculated R:R Ratio</span>
                <span
                  className={`text-xl font-black font-mono ${
                    isHealthyRR ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  1 : {rrRatio}
                </span>
              </div>

              {/* Progress bar visual */}
              <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden flex">
                <div
                  className="bg-rose-500 h-full"
                  style={{ width: `${Math.min(50, 100 / (1 + Number(rrRatio)))}%` }}
                />
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${Math.max(50, (100 * Number(rrRatio)) / (1 + Number(rrRatio)))}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-rose-400">Risk: ₹{riskPerShare.toFixed(2)}</span>
                <span className="text-emerald-400">Reward: ₹{rewardPerShare.toFixed(2)}</span>
              </div>

              <div
                className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                  isHealthyRR
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                    : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                }`}
              >
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  {isHealthyRR
                    ? 'Favorable Setup: Meets the minimum 1:2.0 institutional edge threshold.'
                    : 'Caution: Setup yields less than 1:2.0. Consider tightening stop or passing.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. INDIA VIX Volatility Gauge & Portfolio Beta Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* VIX Panel (6 cols) */}
        <div className="lg:col-span-6 glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-violet-500/15 text-violet-400 border border-violet-500/30">
                <Gauge className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Macro Volatility: INDIA VIX
                </h3>
                <p className="text-[11px] text-slate-400">Annualized 30-day volatility expectation</p>
              </div>
            </div>
            <span className={`font-mono font-bold text-xs ${vixColorClass}`}>
              {vixValue.toFixed(2)}
            </span>
          </div>

          <div className="space-y-3 text-xs leading-relaxed">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
              <span className="text-slate-400">Current Regime:</span>
              <span className="font-bold text-white">{vixLabel}</span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
              <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                <span>&lt; 15</span>
                <span className="block text-[9px] text-slate-400">Low</span>
              </div>
              <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                <span>15 - 25</span>
                <span className="block text-[9px] text-slate-400">Normal</span>
              </div>
              <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300">
                <span>25 - 35</span>
                <span className="block text-[9px] text-slate-400">High</span>
              </div>
              <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300">
                <span>&gt; 35</span>
                <span className="block text-[9px] text-slate-400">Extreme</span>
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Risk & Beta Metrics (6 cols) */}
        <div className="lg:col-span-6 glass-card p-6 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="pb-3 border-b border-white/5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Systematic Portfolio Beta & VaR
            </h3>
            <p className="text-[11px] text-slate-400">Value at Risk (95% 1-day horizon)</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase block mb-1">
                Portfolio Beta vs NIFTY
              </span>
              <span className="text-xl font-bold text-cyan-400">1.08</span>
              <span className="text-[10px] text-slate-500 block mt-1">Normal Market Sensitivity</span>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase block mb-1">
                Daily VaR (95%)
              </span>
              <span className="text-xl font-bold text-amber-400">₹4,960</span>
              <span className="text-[10px] text-slate-500 block mt-1">2.30% Max Est. Daily Loss</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400">
            Holdings are diversified across 4 uncorrelated sectors, maintaining low systemic drawdown risk.
          </div>
        </div>
      </div>

      {/* Regulatory Disclaimer */}
      <Disclaimer variant="full" />
    </div>
  )
}

export default RiskManagement
