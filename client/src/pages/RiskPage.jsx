import React, { useState } from 'react';
import {
  ShieldAlert,
  Calculator,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  DollarSign,
  TrendingDown,
  Info,
} from 'lucide-react';
import { useMarketStore } from '../store/useMarketStore';

export const RiskPage = () => {
  const { indices } = useMarketStore();
  const vixIndex = indices.find((i) => i.symbol.includes('VIX')) || {
    price: 12.85,
    change: -0.42,
    changePercent: -3.16,
  };

  // Position Size Calculator State
  const [accountSize, setAccountSize] = useState(500000);
  const [riskPercent, setRiskPercent] = useState(1.5);
  const [entryPrice, setEntryPrice] = useState(2950.00);
  const [stopLossPrice, setStopLossPrice] = useState(2900.00);

  // Risk to Reward Calculator State
  const [rrEntry, setRrEntry] = useState(1680.00);
  const [rrStop, setRrStop] = useState(1650.00);
  const [rrTarget, setRrTarget] = useState(1750.00);

  // Position Size Calculations
  const riskAmount = (accountSize * riskPercent) / 100;
  const perShareRisk = Math.abs(entryPrice - stopLossPrice);
  const positionShares = perShareRisk > 0 ? Math.floor(riskAmount / perShareRisk) : 0;
  const positionCapital = positionShares * entryPrice;

  // R:R Calculations
  const riskDistance = Math.abs(rrEntry - rrStop);
  const rewardDistance = Math.abs(rrTarget - rrEntry);
  const rrRatio = riskDistance > 0 ? (rewardDistance / riskDistance).toFixed(2) : '0.00';
  const numericRr = Number(rrRatio);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-accent" />
            <span>Risk Architecture & Quantitative Calculators</span>
          </h1>
          <p className="text-xs text-surface-400">
            Professional position sizing, risk-to-reward validation, VaR models, and systemic volatility metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
        </div>
      </div>

      {/* Volatility & Portfolio Risk Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* INDIA VIX Live Card */}
        <div className="glass-card border-primary-500/30 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">INDIA VIX Volatility</span>
            <Activity className="w-5 h-5 text-accent" />
          </div>
          <div className="text-3xl font-black text-white mt-1">
            {Number(vixIndex.price).toFixed(2)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-xs font-mono text-emerald-400">{vixIndex.changePercent}% session</span>
            <span className="text-accent font-semibold text-[11px]">Low Market Stress</span>
          </div>
        </div>

        {/* Value at Risk (VaR 95%) */}
        <div className="glass-card">
          <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Parametric VaR (95% 1-Day)</span>
          <div className="text-3xl font-black text-danger mt-1">₹14,200.00</div>
          <div className="mt-2 text-[11px] text-surface-400">
            Max expected daily loss at 95% confidence horizon
          </div>
        </div>

        {/* Portfolio Beta */}
        <div className="glass-card">
          <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Weighted Portfolio Beta</span>
          <div className="text-3xl font-black text-white mt-1">0.92</div>
          <div className="mt-2 text-[11px] text-surface-400">
            8% less volatile than the benchmark NIFTY 50
          </div>
        </div>

        {/* Concentration Risk */}
        <div className="glass-card">
          <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Max Single-Stock Cap</span>
          <div className="text-3xl font-black text-warning mt-1">32.9%</div>
          <div className="mt-2 text-[11px] text-surface-400">
            Reliance Industries (Well within 40% prudential cap)
          </div>
        </div>
      </div>

      {/* Main Section: Calculators Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Position Size Calculator */}
        <div className="glass-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-surface-800">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-accent" />
              <h3 className="font-bold text-white text-base">Position Size Calculator</h3>
            </div>
            </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-surface-300">Total Account Capital (₹)</label>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(Number(e.target.value))}
                className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-surface-300">Risk % Per Trade</label>
              <input
                type="number"
                step="0.25"
                value={riskPercent}
                onChange={(e) => setRiskPercent(Number(e.target.value))}
                className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-surface-300">Entry Target Price (₹)</label>
              <input
                type="number"
                step="0.05"
                value={entryPrice}
                onChange={(e) => setEntryPrice(Number(e.target.value))}
                className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-surface-300">Stop Loss Price (₹)</label>
              <input
                type="number"
                step="0.05"
                value={stopLossPrice}
                onChange={(e) => setStopLossPrice(Number(e.target.value))}
                className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* Computed Results Box */}
          <div className="p-4 rounded-xl bg-surface-950/80 border border-surface-800 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-surface-400 block">Recommended Position</span>
                <span className="text-xl font-black text-accent">{positionShares} Shares</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-surface-400 block">Maximum Loss</span>
                <span className="text-xl font-black text-danger">₹{riskAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-bold text-surface-400 block">Capital Outlay</span>
                <span className="text-xl font-black text-white">₹{positionCapital.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="text-[11px] text-surface-400 pt-2 border-t border-surface-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              <span>Even if stopped out at ₹{stopLossPrice}, your loss will strictly not exceed {riskPercent}% (₹{riskAmount.toLocaleString('en-IN')}).</span>
            </div>
          </div>
        </div>

        {/* 2. Risk-to-Reward Calculator */}
        <div className="glass-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-surface-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-primary-400" />
              <h3 className="font-bold text-white text-base">Risk-to-Reward (R:R) Validator</h3>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                numericRr >= 2
                  ? 'bg-accent/20 text-accent border border-accent/30'
                  : numericRr >= 1
                  ? 'bg-warning/20 text-warning border border-warning/30'
                  : 'bg-danger/20 text-danger border border-danger/30'
              }`}
            >
              R:R {rrRatio}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-surface-300">Entry Price (₹)</label>
              <input
                type="number"
                step="0.05"
                value={rrEntry}
                onChange={(e) => setRrEntry(Number(e.target.value))}
                className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-surface-300">Stop Loss (₹)</label>
              <input
                type="number"
                step="0.05"
                value={rrStop}
                onChange={(e) => setRrStop(Number(e.target.value))}
                className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-surface-300">Take Profit Target (₹)</label>
              <input
                type="number"
                step="0.05"
                value={rrTarget}
                onChange={(e) => setRrTarget(Number(e.target.value))}
                className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* R:R Visual Feedback */}
          <div className="p-4 rounded-xl bg-surface-950/80 border border-surface-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-surface-400">Risk per share: ₹{riskDistance.toFixed(2)}</span>
              <span className="text-surface-400">Potential Reward: ₹{rewardDistance.toFixed(2)}</span>
            </div>

            {/* R:R Visual Bar */}
            <div className="h-3 w-full bg-surface-800 rounded-full flex overflow-hidden">
              <div
                className="h-full bg-danger transition-all duration-300"
                style={{ width: `${Math.max(15, Math.min(50, (riskDistance / (riskDistance + rewardDistance || 1)) * 100))}%` }}
              />
              <div
                className="h-full bg-accent transition-all duration-300 flex-1"
              />
            </div>

            <div className="pt-2 border-t border-surface-800 text-xs">
              {numericRr >= 2 ? (
                <div className="text-accent flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>Optimal Trade Geometry! High positive expectancy even with a 40% win rate.</span>
                </div>
              ) : numericRr >= 1 ? (
                <div className="text-warning flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>Acceptable setup, but requires greater than 55% win rate to overcome friction and fees.</span>
                </div>
              ) : (
                <div className="text-danger flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>Unfavorable Trade! You are risking more than your potential reward. Avoid or adjust targets.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Educational Note about Risk Management Principles */}
      <div className="p-5 rounded-xl bg-surface-900/60 border border-surface-800 space-y-3 text-xs text-surface-300 leading-relaxed">
        <div className="flex items-center gap-2 font-bold text-white text-sm">
          <Info className="w-4 h-4 text-accent" />
          <span>Core Axioms of Institutional Risk Management</span>
        </div>
        <p>
          Successful discretionary and algorithmic trading is fundamentally a game of asymmetric risk asymmetry. Professional funds never risk more than 1% to 2% of liquid capital on any single setup. Always determine your invalidation point (Stop Loss) before calculating your trade size. As volatility spikes (INDIA VIX &gt; 18), decrease leverage and position sizes proportionately to maintain constant portfolio variance.
        </p>
      </div>
    </div>
  );
};

export default RiskPage;
