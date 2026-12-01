import React from 'react';

export const CardSkeleton = () => (
  <div className="glass-card animate-pulse space-y-3">
    <div className="flex justify-between items-center">
      <div className="h-4 bg-surface-800 rounded w-24"></div>
      <div className="w-8 h-8 bg-surface-800 rounded-lg"></div>
    </div>
    <div className="h-8 bg-surface-800 rounded w-32"></div>
    <div className="h-4 bg-surface-800 rounded w-20"></div>
  </div>
);

export const ChartSkeleton = ({ height = 'h-72' }) => (
  <div className={`glass-card animate-pulse flex flex-col justify-between ${height}`}>
    <div className="flex justify-between items-center border-b border-surface-800/80 pb-3">
      <div className="space-y-1">
        <div className="h-5 bg-surface-800 rounded w-36"></div>
        <div className="h-3 bg-surface-800/70 rounded w-20"></div>
      </div>
      <div className="flex gap-2">
        <div className="h-7 w-12 bg-surface-800 rounded"></div>
        <div className="h-7 w-12 bg-surface-800 rounded"></div>
        <div className="h-7 w-12 bg-surface-800 rounded"></div>
      </div>
    </div>
    <div className="flex items-end gap-2 h-48 pt-6 pb-2 px-2">
      {Array.from({ length: 16 }).map((_, i) => (
        <div
          key={i}
          className="flex-1 bg-surface-800/50 rounded-t"
          style={{ height: `${Math.floor(20 + Math.sin(i) * 30 + (i % 5) * 12)}%` }}
        ></div>
      ))}
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="glass-card space-y-3 animate-pulse">
    <div className="h-6 bg-surface-800 rounded w-1/4 mb-4"></div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center justify-between py-2.5 border-b border-surface-800/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-surface-800"></div>
          <div className="space-y-1">
            <div className="h-4 bg-surface-800 rounded w-24"></div>
            <div className="h-3 bg-surface-800/60 rounded w-16"></div>
          </div>
        </div>
        <div className="h-4 bg-surface-800 rounded w-20"></div>
        <div className="h-4 bg-surface-800 rounded w-16"></div>
      </div>
    ))}
  </div>
);

export default { CardSkeleton, ChartSkeleton, TableSkeleton };
