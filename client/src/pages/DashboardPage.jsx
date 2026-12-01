import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Layers,
  Star,
  Sparkles,
  Clock,
  ArrowUpRight,
  ExternalLink,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import TickerStrip from '../components/dashboard/TickerStrip';
import MarketOverviewCards from '../components/dashboard/MarketOverviewCards';
import { StatCard } from '../components/shared/StatCard';
import { useMarketStore } from '../store/useMarketStore';
import { useMarketData } from '../hooks/useMarketData';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { topMovers } = useMarketStore();
  const { refetchMarketData, isFetching } = useMarketData();
  const [moverTab, setMoverTab] = useState('gainers'); // 'gainers' | 'losers'

  // Multi-index comparative 5-day data for NIFTY vs SENSEX (% normalized from baseline 100)
  const comparativeChartData = [
    { day: 'Mon', nifty: 24520, sensex: 80450, niftyPct: 0.0, sensexPct: 0.0 },
    { day: 'Tue', nifty: 24610, sensex: 80720, niftyPct: 0.36, sensexPct: 0.33 },
    { day: 'Wed', nifty: 24580, sensex: 80690, niftyPct: 0.24, sensexPct: 0.29 },
    { day: 'Thu', nifty: 24740, sensex: 81120, niftyPct: 0.89, sensexPct: 0.83 },
    { day: 'Fri (Today)', nifty: 24850, sensex: 81320, niftyPct: 1.34, sensexPct: 1.08 },
  ];

  const sectorPerformance = [
    { name: 'Nifty IT', change: 2.15, positive: true },
    { name: 'Nifty Auto', change: 1.68, positive: true },
    { name: 'Nifty Bank', change: 0.75, positive: true },
    { name: 'Nifty Metal', change: 0.42, positive: true },
    { name: 'Nifty FMCG', change: -0.32, positive: false },
    { name: 'Nifty Pharma', change: -0.84, positive: false },
    { name: 'Nifty Media', change: -1.25, positive: false },
  ];

  const newsItems = [
    {
      id: 1,
      title: 'RBI maintains status quo on repo rate at 6.5%, upgrades FY25 GDP growth forecast',
      source: 'Economic Times',
      time: '28m ago',
      category: 'Macro',
    },
    {
      id: 2,
      title: 'IT bellwethers lead benchmark indices higher following strong cloud revenue expansions',
      source: 'Moneycontrol',
      time: '1h ago',
      category: 'Equities',
    },
    {
      id: 3,
      title: 'FIIs turn net buyers in Indian cash equities, injecting ₹1,850 crore in current session',
      source: 'Bloomberg Quint',
      time: '2h ago',
      category: 'Institutional',
    },
    {
      id: 4,
      title: 'Crude oil retreats below $78/bbl amid softening Middle East geopolitical tensions',
      source: 'Reuters',
      time: '3h ago',
      category: 'Commodities',
    },
    {
      id: 5,
      title: 'Automakers post steady festive season dispatches; EV segment registers 24% YoY surge',
      source: 'Mint',
      time: '4h ago',
      category: 'Auto',
    },
    {
      id: 6,
      title: 'US CPI print aligns with expectations at 2.4%, boosting global risk-on sentiment',
      source: 'Financial Times',
      time: '5h ago',
      category: 'Global',
    },
  ];

  const CustomChartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel p-3 rounded-lg border border-surface-700 shadow-xl text-xs space-y-1">
          <p className="font-semibold text-white border-b border-surface-800 pb-1">{label}</p>
          <div className="flex items-center justify-between gap-4">
            <span className="text-accent flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-accent" /> NIFTY 50:
            </span>
            <span className="font-bold text-white">
              ₹{payload[0].value.toLocaleString('en-IN')} (+{payload[0].payload.niftyPct}%)
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-primary-400 flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-primary-400" /> SENSEX:
            </span>
            <span className="font-bold text-white">
              ₹{payload[1].value.toLocaleString('en-IN')} (+{payload[1].payload.sensexPct}%)
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Top Ticker Strip */}
      <TickerStrip />

      {/* Market Status Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface-900/60 border border-surface-800/80">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-accent" />
          <div>
            <span className="text-xs font-semibold text-white">NSE India Session Active:</span>
            <span className="text-xs text-surface-400 ml-1.5">
              Trading hours: 09:15 AM – 03:30 PM IST (Pre-market 09:00 AM)
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-surface-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Market closes in 2h 45m
          </span>
          <button
            onClick={() => refetchMarketData()}
            disabled={isFetching}
            className="p-1.5 rounded-lg bg-surface-800 hover:bg-surface-700 text-surface-300 hover:text-white transition-colors"
            title="Refresh market feeds"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-accent' : ''}`} />
          </button>
        </div>
      </div>

      {/* Market Indices Overview Cards */}
      <MarketOverviewCards />

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Virtual Portfolio Value"
          value="₹10,98,450.00"
          change="+₹98,450.00"
          changePercent={9.84}
          icon={Wallet}
          subtitle="All time"
          sparklineData={[100, 102, 101, 104, 106, 107, 109.8]}
        />
        <StatCard
          title="Today's Simulated P&L"
          value="+₹14,280.50"
          change="+₹14,280.50"
          changePercent={1.32}
          icon={TrendingUp}
          subtitle="4 active positions"
          sparklineData={[0, 4, 2, 7, 9, 11, 14.2]}
        />
        <StatCard
          title="Active Positions"
          value="4"
          change="3 Long / 1 Short"
          icon={Layers}
          subtitle="Margin utilized: 38%"
        />
        <StatCard
          title="Watchlist Symbols"
          value="18"
          change="12 Bullish / 6 Bearish"
          icon={Star}
          subtitle="3 price alerts armed"
        />
      </div>

      {/* Main Section: 60% Left Chart + 40% Right AI & Movers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 60%: Multi-Index Comparative 5-Day Chart */}
        <div className="lg:col-span-7 glass-card flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-800/80 pb-3">
            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <span>Index Performance Trajectory</span>
                <span className="text-xs font-normal text-surface-400">(5-Day Horizon)</span>
              </h3>
              <p className="text-xs text-surface-400">
                Comparative correlation: NIFTY 50 vs BSE SENSEX
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-accent bg-accent/10 px-2.5 py-1 rounded-md border border-accent/20">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                NIFTY +1.34%
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-primary-400 bg-primary-500/10 px-2.5 py-1 rounded-md border border-primary-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                SENSEX +1.08%
              </span>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparativeChartData} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: '#1e293b' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  stroke="#64748b"
                  domain={['dataMin - 100', 'dataMax + 100']}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ paddingBottom: '10px', fontSize: '12px' }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="nifty"
                  name="NIFTY 50"
                  stroke="#00d4aa"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#00d4aa' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="sensex"
                  name="BSE SENSEX"
                  stroke="#2a9df4"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#2a9df4' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-surface-800/80 flex items-center justify-between text-xs text-surface-400">
            <span>Broad-market breadth: 34 Advances / 16 Declines in NIFTY 50</span>
            <button
              onClick={() => navigate('/market')}
              className="text-accent hover:underline flex items-center gap-1 font-semibold"
            >
              Explore Full Market <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right 40%: AI Daily Brief & Top Movers */}
        <div className="lg:col-span-5 space-y-5">
          {/* AI Daily Brief Card */}
          <div className="glass-card relative overflow-hidden border-accent/30 bg-gradient-to-br from-surface-900/90 via-surface-900/60 to-accent/5">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-800/60">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-accent/20 text-accent">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">AI Morning Market Brief</h4>
                  <span className="text-[10px] text-surface-400">Generated 09:10 AM IST</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/ai-assistant')}
                className="text-xs text-accent font-semibold hover:underline flex items-center gap-1"
              >
                Deep Chat <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-surface-300 leading-relaxed">
              Indices opened gap-up driven by short covering in Bank Nifty heavyweights and positive Asian cues.
              NIFTY support is established firmly at <strong className="text-white">24,720</strong>, with immediate
              pivot resistance at <strong className="text-white">24,940</strong>. India VIX retreated below 13,
              favoring bullish options spreads and trend continuations.
            </p>
            <div className="mt-3 pt-2.5 border-t border-surface-800/60 flex items-center gap-2">
              <span className="text-[11px] font-semibold text-surface-400">Recommended Stance:</span>
              <span className="text-xs font-mono text-emerald-400">Bullish</span>
            </div>
          </div>

          {/* Top Movers (Gainers / Losers Tabs) */}
          <div className="glass-card">
            <div className="flex items-center justify-between pb-3 border-b border-surface-800">
              <div className="flex gap-2">
                <button
                  onClick={() => setMoverTab('gainers')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                    moverTab === 'gainers'
                      ? 'bg-accent/20 text-accent border border-accent/30'
                      : 'text-surface-400 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Top Gainers
                </button>
                <button
                  onClick={() => setMoverTab('losers')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                    moverTab === 'losers'
                      ? 'bg-danger/20 text-danger border border-danger/30'
                      : 'text-surface-400 hover:text-white'
                  }`}
                >
                  <TrendingDown className="w-3.5 h-3.5" />
                  Top Losers
                </button>
              </div>
              <span className="text-[11px] text-surface-400">NIFTY 50 Constituents</span>
            </div>

            <div className="divide-y divide-surface-800/60 mt-1">
              {(moverTab === 'gainers' ? topMovers.gainers : topMovers.losers).map((stock) => {
                const isGain = Number(stock.changePercent) >= 0;
                return (
                  <div
                    key={stock.symbol}
                    onClick={() => navigate(`/analysis/${stock.symbol}`)}
                    className="flex items-center justify-between py-2.5 px-2 hover:bg-surface-800/40 rounded-lg cursor-pointer transition-colors gap-2"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-white flex items-center gap-1.5 min-w-0">
                        <span className="shrink-0">{stock.symbol}</span>
                        <span className="text-[10px] text-surface-400 font-normal truncate hidden sm:inline">
                          {stock.name}
                        </span>
                      </div>
                      <div className="text-[10px] text-surface-400 truncate">Vol: {stock.volume}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-semibold text-white">
                        ₹{Number(stock.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          isGain ? 'text-accent' : 'text-danger'
                        }`}
                      >
                        {isGain ? '+' : ''}
                        {Number(stock.changePercent).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: News Feed (6 items) + Sector Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* News Feed (7 cols) */}
        <div className="lg:col-span-7 glass-card">
          <div className="flex items-center justify-between pb-3 border-b border-surface-800/80">
            <div>
              <h3 className="font-bold text-white text-base">Live Terminal Wire</h3>
              <p className="text-xs text-surface-400">Institutional headlines & macroeconomic flashes</p>
            </div>
            <button
              onClick={() => navigate('/news')}
              className="text-xs text-accent font-semibold hover:underline flex items-center gap-1"
            >
              All News <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            {newsItems.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate('/news')}
                className="p-3 rounded-lg bg-surface-900/60 hover:bg-surface-800/80 border border-surface-800 cursor-pointer transition-all flex flex-col justify-between space-y-2"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-1.5 py-0.5 rounded bg-surface-800 text-primary-400 font-medium">
                    {item.category}
                  </span>
                  <span className="text-surface-400">{item.time}</span>
                </div>
                <p className="text-xs font-medium text-surface-200 line-clamp-2 hover:text-white transition-colors">
                  {item.title}
                </p>
                <div className="flex items-center justify-between text-[10px] text-surface-400 pt-1 border-t border-surface-800/50">
                  <span>{typeof item.source === 'object' ? (item.source?.name || 'News') : item.source}</span>
                  <ExternalLink className="w-3 h-3 text-surface-500" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sector Performance Bars (5 cols) */}
        <div className="lg:col-span-5 glass-card flex flex-col justify-between">
          <div className="pb-3 border-b border-surface-800/80">
            <h3 className="font-bold text-white text-base">NSE Sectoral Heat</h3>
            <p className="text-xs text-surface-400">Intraday rotation & capital flow distribution</p>
          </div>

          <div className="space-y-3 mt-3">
            {sectorPerformance.map((sec) => (
              <div key={sec.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-surface-200">{sec.name}</span>
                  <span
                    className={`font-semibold ${
                      sec.positive ? 'text-accent' : 'text-danger'
                    }`}
                  >
                    {sec.positive ? '+' : ''}
                    {sec.change.toFixed(2)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-surface-800 rounded-full overflow-hidden flex">
                  {sec.positive ? (
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.abs(sec.change) * 35)}%` }}
                    />
                  ) : (
                    <div
                      className="h-full bg-danger rounded-full transition-all duration-500 ml-auto"
                      style={{ width: `${Math.min(100, Math.abs(sec.change) * 35)}%` }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-surface-800/80 flex items-center justify-between text-xs text-surface-400">
            <span>Leadership: Technology & Automobiles</span>
            <button
              onClick={() => navigate('/market')}
              className="text-accent hover:underline font-semibold"
            >
              Drilldown
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
