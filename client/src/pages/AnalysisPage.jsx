import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Sparkles,
  Search,
  Sliders,
  Check,
  RefreshCw,
  Share2,
  Bookmark,
  Activity,
  Layers,
  ArrowRight,
} from 'lucide-react';
import CandlestickChart from '../components/charts/CandlestickChart';
import DataFreshnessBadge from '../components/shared/DataFreshnessBadge';
import Disclaimer from '../components/shared/Disclaimer';
import { useMarketStore } from '../store/useMarketStore';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  ReferenceLine,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';

export const AnalysisPage = () => {
  const { symbol: routeSymbol } = useParams();
  const navigate = useNavigate();
  const currentSymbol = routeSymbol || 'RELIANCE';

  const [searchVal, setSearchVal] = useState('');
  const [timeframe, setTimeframe] = useState('1D');
  const [activeIndicators, setActiveIndicators] = useState({
    sma20: true,
    sma50: true,
    ema20: false,
    bollinger: false,
  });

  const { lastUpdated, connectionStatus } = useMarketStore();

  const timeframes = ['1m', '5m', '15m', '1H', '1D', '1W', '1M'];

  const toggleIndicator = (key) => {
    setActiveIndicators((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/analysis/${encodeURIComponent(searchVal.trim().toUpperCase())}`);
      setSearchVal('');
    }
  };

  // Mock OHLCV candle dataset for the symbol
  const candleData = [
    { time: '2026-10-01', open: 2880, high: 2910, low: 2865, close: 2905, volume: 4500000 },
    { time: '2026-10-02', open: 2910, high: 2930, low: 2895, close: 2915, volume: 3800000 },
    { time: '2026-10-03', open: 2912, high: 2945, low: 2900, close: 2935, volume: 5200000 },
    { time: '2026-10-06', open: 2940, high: 2960, low: 2925, close: 2950, volume: 6100000 },
    { time: '2026-10-07', open: 2945, high: 2975, low: 2930, close: 2968, volume: 5800000 },
    { time: '2026-10-08', open: 2970, high: 2975, low: 2920, close: 2930, volume: 4900000 },
    { time: '2026-10-09', open: 2925, high: 2955, low: 2910, close: 2945, volume: 4200000 },
    { time: '2026-10-10', open: 2950, high: 2985, low: 2940, close: 2975, volume: 7200000 },
    { time: '2026-10-13', open: 2980, high: 3010, low: 2965, close: 2995, volume: 6800000 },
    { time: '2026-10-14', open: 2990, high: 3015, low: 2970, close: 2985, volume: 5100000 },
    { time: '2026-10-15', open: 2980, high: 3000, low: 2960, close: 2990, volume: 4900000 },
    { time: '2026-10-16', open: 2995, high: 3025, low: 2980, close: 3015, volume: 8400000 },
  ];

  // RSI Sub-chart mock time series
  const rsiData = [
    { time: 'Oct 01', rsi: 54.2 },
    { time: 'Oct 02', rsi: 56.1 },
    { time: 'Oct 03', rsi: 59.8 },
    { time: 'Oct 06', rsi: 62.4 },
    { time: 'Oct 07', rsi: 66.7 },
    { time: 'Oct 08', rsi: 58.2 },
    { time: 'Oct 09', rsi: 60.5 },
    { time: 'Oct 10', rsi: 65.9 },
    { time: 'Oct 13', rsi: 69.8 },
    { time: 'Oct 14', rsi: 66.4 },
    { time: 'Oct 15', rsi: 67.8 },
    { time: 'Oct 16', rsi: 72.4 }, // Overbought border
  ];

  // MACD Sub-chart mock time series
  const macdData = [
    { time: 'Oct 01', macd: 12.4, signal: 9.8, hist: 2.6 },
    { time: 'Oct 03', macd: 15.2, signal: 11.0, hist: 4.2 },
    { time: 'Oct 07', macd: 21.0, signal: 14.5, hist: 6.5 },
    { time: 'Oct 08', macd: 18.2, signal: 15.6, hist: 2.6 },
    { time: 'Oct 10', macd: 22.8, signal: 17.2, hist: 5.6 },
    { time: 'Oct 14', macd: 25.1, signal: 19.4, hist: 5.7 },
    { time: 'Oct 16', macd: 28.6, signal: 21.5, hist: 7.1 },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Bar & Symbol Selector */}
      <div className="glass-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-primary-500 flex items-center justify-center font-black text-surface-950 text-base shadow-md">
            {currentSymbol.slice(0, 3)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {currentSymbol}
              </h1>
              <span className="text-[10px] text-slate-500 font-mono">NSE · EQ</span>
              <DataFreshnessBadge lastUpdated={lastUpdated} connectionStatus={connectionStatus} />
            </div>
            <p className="text-xs text-surface-400">
              National Stock Exchange of India • Primary Tech & Energy Constituent
            </p>
          </div>
        </div>

        {/* Quick Search & Symbol Switcher */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative w-48 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <input
              type="text"
              placeholder="Jump to symbol..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full bg-surface-950/80 border border-surface-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-surface-500 focus:outline-none focus:border-accent"
            />
          </form>
          <button
            onClick={() => navigate('/ai-assistant')}
            className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Copilot</span>
          </button>
        </div>
      </div>

      {/* Main Analysis Grid: Left 8 cols chart + Right 4 cols key stats & AI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 cols: Interactive Candlestick + Indicators + Subcharts */}
        <div className="lg:col-span-8 space-y-4">
          {/* Chart Controls Bar */}
          <div className="glass px-4 py-2.5 rounded-xl border border-surface-800/80 flex flex-wrap items-center justify-between gap-3">
            {/* Timeframe Pills */}
            <div className="flex items-center gap-1">
              {timeframes.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    timeframe === tf
                      ? 'bg-accent text-surface-950 shadow-sm shadow-accent/20'
                      : 'text-surface-400 hover:text-white hover:bg-surface-800/80'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            {/* Indicator Toggles */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-surface-400 font-medium mr-1 flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5" /> Overlays:
              </span>
              {[
                { key: 'sma20', label: 'SMA 20', color: 'text-primary-400' },
                { key: 'sma50', label: 'SMA 50', color: 'text-warning' },
                { key: 'ema20', label: 'EMA 20', color: 'text-purple-400' },
                { key: 'bollinger', label: 'Bollinger', color: 'text-accent' },
              ].map(({ key, label, color }) => (
                <button
                  key={key}
                  onClick={() => toggleIndicator(key)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold border transition-all flex items-center gap-1 ${
                    activeIndicators[key]
                      ? 'bg-surface-800 border-surface-600 text-white shadow-inner'
                      : 'border-surface-800/60 text-surface-400 hover:text-white'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${activeIndicators[key] ? 'bg-accent' : 'bg-surface-600'}`} />
                  <span className={activeIndicators[key] ? color : ''}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Candlestick Chart (lightweight-charts) */}
          <div className="glass-card p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold text-white">₹3,015.00</span>
                <span className="text-xs font-mono text-emerald-400">+₹65.20 (+2.26%)</span>
              </div>
              <span className="text-xs text-surface-400">High: ₹3,025.00 • Low: ₹2,980.00</span>
            </div>
            <CandlestickChart
              data={candleData}
              height={380}
              showVolume={true}
              indicators={activeIndicators}
            />
          </div>

          {/* Sub-chart: RSI (14) with 30 / 70 Threshold Lines */}
          <div className="glass-card">
            <div className="flex items-center justify-between pb-2 border-b border-surface-800/80">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">RSI (14) Indicator</span>
                <span className="text-[11px] font-semibold text-accent">Value: 72.4 (Overbought territory)</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-surface-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-danger" /> Upper Limit (70)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-accent" /> Lower Limit (30)
                </span>
              </div>
            </div>

            <div className="h-28 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rsiData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                  <YAxis domain={[15, 85]} ticks={[30, 50, 70]} stroke="#64748b" tick={{ fontSize: 10 }} />
                  <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <ReferenceLine y={70} stroke="#ff4d6a" strokeDasharray="3 3" />
                  <ReferenceLine y={30} stroke="#00d4aa" strokeDasharray="3 3" />
                  <ReferenceLine y={50} stroke="#334155" strokeDasharray="2 2" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Line type="monotone" dataKey="rsi" stroke="#52bcff" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sub-chart: MACD (12, 26, 9) */}
          <div className="glass-card">
            <div className="flex items-center justify-between pb-2 border-b border-surface-800/80">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">MACD (12, 26, 9) Convergence</span>
                <span className="text-[11px] font-semibold text-accent">Bullish Histogram Expansion</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-surface-400">
                <span className="text-primary-400 font-semibold">MACD: 28.6</span>
                <span className="text-warning font-semibold">Signal: 21.5</span>
              </div>
            </div>

            <div className="h-28 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={macdData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                  <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                  <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Bar
                    dataKey="hist"
                    name="Histogram"
                    fill="#00d4aa"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 4 cols: Key Stats & AI Analysis Panel */}
        <div className="lg:col-span-4 space-y-5">
          {/* Key Instrument Statistics */}
          <div className="glass-card">
            <div className="pb-3 border-b border-surface-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">Key Trading Statistics</h3>
              <span className="text-xs text-accent font-semibold">Live Session</span>
            </div>

            <div className="divide-y divide-surface-800/60 text-xs">
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">Open Price</span>
                <span className="font-semibold text-white">₹2,995.00</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">Day High</span>
                <span className="font-semibold text-accent">₹3,025.00</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">Day Low</span>
                <span className="font-semibold text-danger">₹2,980.00</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">Previous Close</span>
                <span className="font-semibold text-white">₹2,949.80</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">Session Volume</span>
                <span className="font-semibold text-white">8,421,950</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">52-Week High</span>
                <span className="font-semibold text-white">₹3,217.90</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">52-Week Low</span>
                <span className="font-semibold text-white">₹2,220.30</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">VWAP</span>
                <span className="font-semibold text-primary-400">₹3,004.25</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-surface-400">Beta (1Y vs NIFTY)</span>
                <span className="font-semibold text-white">1.12</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-surface-800">
              <button
                onClick={() => navigate(`/paper-trading?symbol=${currentSymbol}`)}
                className="w-full btn-primary py-2 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <span>Execute Paper Order on {currentSymbol}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* AI Comprehensive Analysis Card */}
          <div className="glass-card border-accent/30 bg-gradient-to-br from-surface-900/95 via-surface-900/70 to-accent/5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-surface-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-accent/20 text-accent">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">AI Technical Assessment</h3>
                  <span className="text-[10px] text-surface-400">Model: Gemini Fin-Reasoning v2</span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400">Bullish Breakout</span>
            </div>

            {/* Support and Resistance Levels */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-surface-950/80 border border-surface-800">
                <span className="text-[10px] font-semibold text-surface-400 uppercase tracking-wider block">
                  Support S1 / S2
                </span>
                <div className="text-sm font-bold text-accent mt-0.5">₹2,980 / ₹2,940</div>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-950/80 border border-surface-800">
                <span className="text-[10px] font-semibold text-surface-400 uppercase tracking-wider block">
                  Resistance R1 / R2
                </span>
                <div className="text-sm font-bold text-primary-400 mt-0.5">₹3,040 / ₹3,085</div>
              </div>
            </div>

            {/* Observations Bullet points */}
            <div className="space-y-2 text-xs text-surface-300">
              <div className="font-semibold text-white text-xs">Core AI Observations:</div>
              <ul className="space-y-1.5 pl-3 list-disc marker:text-accent">
                <li>
                  Price printed a decisive high-volume breakout above the 50-day SMA at ₹2,945.
                </li>
                <li>
                  MACD histogram widened to +7.1 with positive line crossover confirmed on daily close.
                </li>
                <li>
                  RSI at 72.4 indicates strong momentum, though intraday mean-reversion pullbacks towards VWAP (₹3,004) offer tactical re-entry opportunities.
                </li>
              </ul>
            </div>

            <button
              onClick={() => navigate('/ai-assistant')}
              className="w-full btn-ghost py-2 text-xs font-semibold flex items-center justify-center gap-2 border-accent/30 text-accent hover:bg-accent/10"
            >
              <span>Ask AI Copilot for Trade Playbook</span>
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Persistent Disclaimer */}
      <Disclaimer />
    </div>
  );
};

export default AnalysisPage;
