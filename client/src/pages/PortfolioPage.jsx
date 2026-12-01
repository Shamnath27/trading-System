import React, { useState } from 'react';
import {
  Briefcase,
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  ShieldCheck,
  PlusCircle,
  Activity,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import PerformanceChart from '../components/charts/PerformanceChart';
import { StatCard } from '../components/shared/StatCard';

export const PortfolioPage = () => {
  const [selectedPortfolio, setSelectedPortfolio] = useState('portfolio_growth');

  const portfolios = [
    { id: 'portfolio_growth', name: 'Alpha Growth Portfolio (Equity Core)' },
    { id: 'portfolio_momentum', name: 'Intraday & Swing Momentum Book' },
    { id: 'portfolio_crypto', name: 'Digital Asset Reserves' },
  ];

  const holdings = [
    {
      symbol: 'RELIANCE',
      name: 'Reliance Industries',
      qty: 120,
      avgCost: 2850.00,
      currentPrice: 3015.00,
      currentValue: 361800.00,
      unrealizedPnl: 19800.00,
      changePercent: 5.79,
    },
    {
      symbol: 'TCS',
      name: 'Tata Consultancy Services',
      qty: 60,
      avgCost: 3950.00,
      currentPrice: 4180.00,
      currentValue: 250800.00,
      unrealizedPnl: 13800.00,
      changePercent: 5.82,
    },
    {
      symbol: 'HDFCBANK',
      name: 'HDFC Bank Ltd',
      qty: 150,
      avgCost: 1620.00,
      currentPrice: 1680.15,
      currentValue: 252022.50,
      unrealizedPnl: 9022.50,
      changePercent: 3.71,
    },
    {
      symbol: 'INFY',
      name: 'Infosys Limited',
      qty: 80,
      avgCost: 1850.00,
      currentPrice: 1920.30,
      currentValue: 153624.00,
      unrealizedPnl: 5624.00,
      changePercent: 3.80,
    },
    {
      symbol: 'TATAMOTORS',
      name: 'Tata Motors Ltd',
      qty: 90,
      avgCost: 950.00,
      currentPrice: 980.50,
      currentValue: 88245.00,
      unrealizedPnl: 2745.00,
      changePercent: 3.21,
    },
  ];

  // Allocation Donut Data
  const allocationData = [
    { name: 'Energy (Reliance)', value: 361800, color: '#00d4aa' },
    { name: 'IT (TCS + Infy)', value: 404424, color: '#2a9df4' },
    { name: 'Banking (HDFC)', value: 252022, color: '#f59e0b' },
    { name: 'Automobile (Tata)', value: 88245, color: '#a855f7' },
  ];

  const transactions = [
    { id: 'tx_1', symbol: 'RELIANCE', type: 'BUY', qty: 40, price: 2880.00, date: '2026-10-12', status: 'FILLED' },
    { id: 'tx_2', symbol: 'TCS', type: 'BUY', qty: 20, price: 4110.00, date: '2026-10-10', status: 'FILLED' },
    { id: 'tx_3', symbol: 'WIPRO', type: 'SELL', qty: 100, price: 545.00, date: '2026-10-08', status: 'FILLED' },
    { id: 'tx_4', symbol: 'HDFCBANK', type: 'BUY', qty: 50, price: 1615.00, date: '2026-10-05', status: 'FILLED' },
  ];

  const totalValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
  const investedAmount = holdings.reduce((sum, h) => sum + h.qty * h.avgCost, 0);
  const totalUnrealizedPnl = totalValue - investedAmount;
  const totalReturnPct = (totalUnrealizedPnl / investedAmount) * 100;

  return (
    <div className="space-y-6">
      {/* Top Header & Selector */}
      <div className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-accent" />
            <span>Portfolio Intelligence & Risk Analytics</span>
          </h1>
          <p className="text-xs text-surface-400">
            Multi-asset performance attribution, Sharpe ratios, and benchmark tracking
          </p>
        </div>

        {/* Portfolio Dropdown */}
        <div className="flex items-center gap-3">
          <select
            value={selectedPortfolio}
            onChange={(e) => setSelectedPortfolio(e.target.value)}
            className="bg-surface-950 border border-surface-700 rounded-xl px-3.5 py-2 text-xs font-semibold text-white focus:outline-none focus:border-accent"
          >
            {portfolios.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Current Portfolio Value"
          value={`₹${totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
          change="+₹50,991.50"
          changePercent={4.82}
          icon={Briefcase}
          subtitle="Net Asset Value"
        />
        <StatCard
          title="Total Invested Capital"
          value={`₹${investedAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
          subtitle="Cost basis across 5 assets"
        />
        <StatCard
          title="Unrealized P&L"
          value={`+₹${totalUnrealizedPnl.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
          change={`+₹${totalUnrealizedPnl.toFixed(2)}`}
          changePercent={totalReturnPct.toFixed(2)}
          icon={TrendingUp}
          subtitle="Open equity upside"
        />
        <StatCard
          title="Total Return %"
          value={`+${totalReturnPct.toFixed(2)}%`}
          change="Outperforming NIFTY by 2.4%"
          changePercent={totalReturnPct.toFixed(2)}
          icon={Activity}
          subtitle="Benchmark Alpha: +2.4%"
        />
      </div>

      {/* Charts Grid: Cumulative Return vs Benchmark (7 cols) + Donut Allocation (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cumulative Return vs Benchmark */}
        <div className="lg:col-span-7 glass-card flex flex-col justify-between">
          <div className="pb-3 border-b border-surface-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-base">Cumulative Alpha Trajectory</h3>
              <p className="text-xs text-surface-400">Portfolio Return vs NIFTY 50 Benchmark</p>
            </div>
            <span className="text-xs font-mono text-emerald-400">+2.4%</span>
          </div>

          <div className="pt-2">
            <PerformanceChart height={280} />
          </div>

          <div className="pt-3 border-t border-surface-800 flex items-center justify-between text-xs text-surface-400">
            <span>Historical Beta: 0.94 (Conservative Defensive Growth)</span>
            <span className="text-accent font-semibold">100% Capital Preserved</span>
          </div>
        </div>

        {/* Asset Allocation Donut */}
        <div className="lg:col-span-5 glass-card flex flex-col justify-between">
          <div className="pb-3 border-b border-surface-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-base">Sector Allocation</h3>
              <p className="text-xs text-surface-400">Capital distribution by sector</p>
            </div>
            <PieIcon className="w-4 h-4 text-primary-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0f172a" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                />
                <Legend
                  verticalAlign="bottom"
                  align="center"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 border-t border-surface-800 text-xs text-surface-400 text-center">
            Max sector cap limit: 40% (Compliant)
          </div>
        </div>
      </div>

      {/* Performance Institutional Metrics Grid */}
      <div className="glass-card">
        <h3 className="font-bold text-white text-sm pb-3 border-b border-surface-800">
          Institutional Risk-Adjusted Metrics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3">
          <div className="p-3 rounded-xl bg-surface-950/70 border border-surface-800">
            <span className="text-[10px] uppercase font-semibold text-surface-400 block">Sharpe Ratio</span>
            <div className="text-xl font-black text-accent mt-1">2.18</div>
            <span className="text-[10px] text-surface-500">Above institutional threshold (1.5)</span>
          </div>
          <div className="p-3 rounded-xl bg-surface-950/70 border border-surface-800">
            <span className="text-[10px] uppercase font-semibold text-surface-400 block">Max Drawdown</span>
            <div className="text-xl font-black text-danger mt-1">-3.42%</div>
            <span className="text-[10px] text-surface-500">Incurred during late September chop</span>
          </div>
          <div className="p-3 rounded-xl bg-surface-950/70 border border-surface-800">
            <span className="text-[10px] uppercase font-semibold text-surface-400 block">Win Rate</span>
            <div className="text-xl font-black text-white mt-1">74.2%</div>
            <span className="text-[10px] text-surface-500">23 profitable trades / 31 total</span>
          </div>
          <div className="p-3 rounded-xl bg-surface-950/70 border border-surface-800">
            <span className="text-[10px] uppercase font-semibold text-surface-400 block">Profit Factor</span>
            <div className="text-xl font-black text-primary-400 mt-1">2.84</div>
            <span className="text-[10px] text-surface-500">Gross Profits / Gross Losses</span>
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between pb-3 border-b border-surface-800">
          <h3 className="font-bold text-white text-base">Active Holdings ({holdings.length})</h3>
          <span className="text-xs text-surface-400">Mark to Market P&L</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-800 text-surface-400 text-xs uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Instrument</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4 text-right">Avg Cost</th>
                <th className="py-3 px-4 text-right">Current Price</th>
                <th className="py-3 px-4 text-right">Market Value</th>
                <th className="py-3 px-4 text-right">Unrealized P&L</th>
                <th className="py-3 px-4 text-right">% Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800/60 text-xs">
              {holdings.map((h) => {
                const isPos = h.unrealizedPnl >= 0;
                return (
                  <tr key={h.symbol} className="hover:bg-surface-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{h.symbol}</div>
                      <div className="text-[11px] text-surface-400">{h.name}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-surface-200">{h.qty}</td>
                    <td className="py-3 px-4 text-right text-surface-300">
                      ₹{h.avgCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-white">
                      ₹{h.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-white">
                      ₹{h.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className={`py-3 px-4 text-right font-bold ${isPos ? 'text-accent' : 'text-danger'}`}>
                      {isPos ? '+' : ''}₹{h.unrealizedPnl.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className={isPos ? 'text-emerald-400 font-mono font-bold text-xs' : 'text-rose-400 font-mono font-bold text-xs'}>
                        {isPos ? '+' : ''}{h.changePercent.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="glass-card overflow-hidden">
        <h3 className="font-bold text-white text-base pb-3 border-b border-surface-800">
          Recent Portfolio Executions
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-surface-800 text-surface-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Instrument</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4 text-right">Shares</th>
                <th className="py-3 px-4 text-right">Executed Price</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800/60">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-surface-800/30">
                  <td className="py-2.5 px-4 font-mono text-surface-400">{t.id}</td>
                  <td className="py-2.5 px-4 font-bold text-white">{t.symbol}</td>
                  <td className="py-2.5 px-4">
                    <span className={t.type === 'BUY' ? 'text-emerald-400 font-mono font-bold text-[11px]' : 'text-rose-400 font-mono font-bold text-[11px]'}>
                      {t.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right text-surface-200 font-medium">{t.qty}</td>
                  <td className="py-2.5 px-4 text-right text-white font-semibold">
                    ₹{t.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-4 text-surface-400">{t.date}</td>
                  <td className="py-2.5 px-4 text-right">
                    <span className="text-[10px] text-slate-400 font-mono">{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PortfolioPage;
