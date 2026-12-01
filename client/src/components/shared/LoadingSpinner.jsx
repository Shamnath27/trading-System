import React from 'react'

export const LoadingSpinner = ({ size = 'md', message = '' }) => {
  const sizeMap = {
    sm: 'w-5 h-5 border-2',
    md: 'w-9 h-9 border-[3px]',
    lg: 'w-14 h-14 border-4',
    fullscreen: 'w-16 h-16 border-4'
  }

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative flex items-center justify-center">
        {/* Outer neon pulse glow */}
        <div className={`absolute rounded-full bg-emerald-500/20 blur-md ${sizeMap[size] || sizeMap.md}`} />
        {/* Rotating gradient ring */}
        <div
          className={`rounded-full border-transparent border-t-emerald-400 border-r-cyan-400 animate-spin ${
            sizeMap[size] || sizeMap.md
          }`}
          style={{ animationDuration: '0.8s' }}
        />
        {/* Inner center dot */}
        <div className="absolute w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
      </div>
      {message && <p className="text-xs font-medium text-slate-400 tracking-wide">{message}</p>}
    </div>
  )

  if (size === 'fullscreen') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0b0d]/90 backdrop-blur-md">
        {spinner}
      </div>
    )
  }

  return spinner
}

export default LoadingSpinner
