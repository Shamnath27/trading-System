import React from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ComposedChart
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload
    return (
      <div className="glass-card p-3 border border-emerald-500/30 bg-[#111318]/95 shadow-xl text-xs rounded-xl backdrop-blur-xl">
        <p className="font-semibold text-slate-300 mb-1.5 pb-1 border-b border-white/10 font-mono">
          {item.date || label}
        </p>
        <div className="space-y-1 font-mono">
          {item.open !== undefined && (
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Open:</span>
              <span className="text-white">₹{item.open}</span>
            </div>
          )}
          {item.high !== undefined && (
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">High:</span>
              <span className="text-emerald-400">₹{item.high}</span>
            </div>
          )}
          {item.low !== undefined && (
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Low:</span>
              <span className="text-rose-400">₹{item.low}</span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Close / Price:</span>
            <span className="font-bold text-emerald-400">
              ₹{item.close !== undefined ? item.close : item.value}
            </span>
          </div>
          {item.volume && (
            <div className="flex justify-between gap-4 pt-1 border-t border-white/5 text-[11px]">
              <span className="text-slate-500">Vol:</span>
              <span className="text-slate-400">{item.volume.toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>
    )
  }
  return null
}

export const PriceChart = ({
  data = [],
  type = 'area',
  symbol = '',
  height = 320,
  showVolume = false
}) => {
  if (!data || data.length === 0) {
    return (
      <div
        style={{ height }}
        className="w-full flex items-center justify-center rounded-xl bg-white/[0.01] border border-white/5 text-slate-500 text-xs"
      >
        Awaiting market tick data for {symbol || 'selected asset'}...
      </div>
    )
  }

  // Determine price bounds for dynamic Y domain
  const prices = data.map((d) => (d.close !== undefined ? d.close : d.value || 0)).filter(Boolean)
  const minPrice = prices.length ? Math.min(...prices) : 0
  const maxPrice = prices.length ? Math.max(...prices) : 100
  const padding = (maxPrice - minPrice) * 0.08 || 5
  const yDomain = [Math.floor(minPrice - padding), Math.ceil(maxPrice + padding)]

  return (
    <div className="w-full relative flex flex-col" style={{ height }}>
      <ResponsiveContainer width="100%" height={showVolume ? height - 70 : height}>
        {type === 'line' ? (
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
            />
            <YAxis
              domain={yDomain}
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey={data[0]?.close !== undefined ? 'close' : 'value'}
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#10b981', stroke: '#0a0b0d', strokeWidth: 2 }}
            />
          </LineChart>
        ) : type === 'candle' ? (
          <ComposedChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
            />
            <YAxis
              domain={yDomain}
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="close"
              stroke="#10b981"
              fill="url(#emeraldGradient)"
              strokeWidth={2}
            />
            <defs>
              <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
          </ComposedChart>
        ) : (
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="70%" stopColor="#06b6d4" stopOpacity={0.08} />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
            />
            <YAxis
              domain={yDomain}
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey={data[0]?.close !== undefined ? 'close' : 'value'}
              stroke="#10b981"
              strokeWidth={2.5}
              fill="url(#chartGradient)"
              activeDot={{ r: 5, fill: '#10b981', stroke: '#0a0b0d', strokeWidth: 2 }}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>

      {/* Subchart: Volume bars */}
      {showVolume && (
        <div className="h-16 w-full pt-1 border-t border-white/[0.04]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 2, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" hide />
              <YAxis hide />
              <Tooltip
                formatter={(val) => [Number(val).toLocaleString(), 'Volume']}
                contentStyle={{ background: '#111318', borderColor: '#334155', borderRadius: '8px' }}
              />
              <Bar
                dataKey="volume"
                fill="#334155"
                opacity={0.6}
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default PriceChart
