import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export const PerformanceChart = ({ data, height = 300 }) => {
  const chartData =
    data && data.length > 0
      ? data
      : [
          { date: 'Oct 01', portfolio: 100000, benchmark: 100000 },
          { date: 'Oct 04', portfolio: 102400, benchmark: 100800 },
          { date: 'Oct 07', portfolio: 101900, benchmark: 101200 },
          { date: 'Oct 10', portfolio: 105600, benchmark: 102400 },
          { date: 'Oct 12', portfolio: 107200, benchmark: 103100 },
          { date: 'Oct 14', portfolio: 106800, benchmark: 103900 },
          { date: 'Oct 16', portfolio: 109850, benchmark: 104500 },
        ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel p-3 rounded-lg border border-surface-700 shadow-xl text-xs space-y-1.5">
          <p className="font-semibold text-white border-b border-surface-800 pb-1">{label}</p>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-accent font-medium">
              <span className="w-2 h-2 rounded-full bg-accent" /> Portfolio:
            </span>
            <span className="font-bold text-white">
              ₹{Number(payload[0].value).toLocaleString('en-IN')}
            </span>
          </div>
          {payload[1] && (
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-primary-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-primary-400" /> NIFTY 50:
              </span>
              <span className="font-bold text-surface-200">
                ₹{Number(payload[1].value).toLocaleString('en-IN')}
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
          <defs>
            <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#00d4aa" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="benchmarkGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2a9df4" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#2a9df4" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="date"
            stroke="#64748b"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={{ stroke: '#1e293b' }}
            tickLine={false}
          />
          <YAxis
            stroke="#64748b"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }}
          />
          <Area
            type="monotone"
            name="Portfolio Value"
            dataKey="portfolio"
            stroke="#00d4aa"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#portfolioGradient)"
          />
          <Area
            type="monotone"
            name="NIFTY 50 Benchmark"
            dataKey="benchmark"
            stroke="#2a9df4"
            strokeWidth={1.8}
            strokeDasharray="4 4"
            fillOpacity={1}
            fill="url(#benchmarkGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceChart;
