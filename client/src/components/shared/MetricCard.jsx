import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

export const MetricCard = ({
  title,
  value,
  change,
  isPositive,
  icon: Icon,
  subtext,
  sparklineData,
  prefix = '',
  suffix = '',
  className = ''
}) => {
  const isUp = isPositive !== undefined ? isPositive : typeof change === 'number' ? change >= 0 : true
  const hasChange = change !== undefined && change !== null

  return (
    <div
      className={`glass-card glass-hover card-shine p-5 flex flex-col justify-between relative overflow-hidden transition-all duration-200 border border-white/5 hover:border-emerald-500/25 ${className}`}
    >
      {/* Top row: Title and Icon */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        {Icon && (
          <div className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-emerald-400 shadow-sm">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Main Value and Sparkline/Subtext */}
      <div>
        <div className="text-2xl font-extrabold tracking-tight text-white mb-2 font-mono">
          {prefix}{value}{suffix}
        </div>

        <div className="flex items-center justify-between text-xs">
          {hasChange ? (
            <div
              className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md ${
                isUp
                  ? 'text-emerald-400 bg-emerald-500/10'
                  : 'text-rose-400 bg-rose-500/10'
              }`}
            >
              {isUp ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span>
                {isUp ? '+' : ''}
                {typeof change === 'number' ? `${change}%` : change}
              </span>
            </div>
          ) : (
            <div />
          )}

          {subtext && (
            <span className="text-[11px] text-slate-400 font-medium">
              {subtext}
            </span>
          )}
        </div>
      </div>

      {/* Optional Mini SVG Sparkline */}
      {sparklineData && sparklineData.length > 1 && (
        <div className="mt-3 pt-2 border-t border-white/[0.04]">
          <svg className="w-full h-7 overflow-visible" viewBox="0 0 100 24">
            {(() => {
              const min = Math.min(...sparklineData)
              const max = Math.max(...sparklineData)
              const range = max - min || 1
              const points = sparklineData
                .map((val, idx) => {
                  const x = (idx / (sparklineData.length - 1)) * 100
                  const y = 22 - ((val - min) / range) * 20
                  return `${x},${y}`
                })
                .join(' ')
              const strokeColor = isUp ? '#10b981' : '#ef4444'

              return (
                <>
                  <polyline
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                  <circle
                    cx="100"
                    cy={22 - ((sparklineData[sparklineData.length - 1] - min) / range) * 20}
                    r="2.5"
                    fill={strokeColor}
                  />
                </>
              )
            })()}
          </svg>
        </div>
      )}
    </div>
  )
}

export default MetricCard
