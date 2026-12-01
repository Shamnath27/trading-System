import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  change,
  changePercent,
  icon: Icon,
  subtitle,
  sparklineData = [],
  className = '',
}) => {
  const isPositive = typeof change === 'number' ? change > 0 : (change && !change.toString().startsWith('-'));
  const isNeutral = change === 0 || change === '0' || change === '0.00' || change === undefined;

  return (
    <div className={`glass-card relative overflow-hidden group hover:border-surface-600 transition-all duration-300 ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-surface-400">
            {title}
          </span>
          <div className="mt-1 text-2xl font-bold text-white tracking-tight">
            {value}
          </div>
        </div>

        {Icon && (
          <div className="p-2.5 rounded-xl bg-surface-800/80 border border-surface-700/60 text-primary-400 group-hover:text-accent transition-colors">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        {(change !== undefined || changePercent !== undefined) && (
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            {isNeutral ? (
              <span className="inline-flex items-center gap-1 text-surface-400 bg-surface-800 px-2 py-0.5 rounded">
                <Minus className="w-3 h-3" />
                <span>0.00%</span>
              </span>
            ) : isPositive ? (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <TrendingUp className="w-3 h-3" />
                <span>
                  {typeof change === 'number' && change > 0 ? `+${change}` : change}
                  {changePercent !== undefined && ` (${changePercent > 0 ? `+${changePercent}` : changePercent}%)`}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                <TrendingDown className="w-3 h-3" />
                <span>
                  {change}
                  {changePercent !== undefined && ` (${changePercent}%)`}
                </span>
              </span>
            )}
            {subtitle && (
              <span className="text-surface-400 font-normal ml-1 text-[11px]">
                {subtitle}
              </span>
            )}
          </div>
        )}

        {sparklineData && sparklineData.length > 1 && (
          <div className="w-20 h-6 flex items-end">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 100 30" preserveAspectRatio="none">
              {(() => {
                const min = Math.min(...sparklineData);
                const max = Math.max(...sparklineData);
                const range = max - min || 1;
                const points = sparklineData
                  .map((val, idx) => {
                    const x = (idx / (sparklineData.length - 1)) * 100;
                    const y = 30 - ((val - min) / range) * 26 - 2;
                    return `${x},${y}`;
                  })
                  .join(' ');
                const strokeColor = isPositive ? '#00d4aa' : '#ff4d6a';
                return (
                  <polyline
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                );
              })()}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
