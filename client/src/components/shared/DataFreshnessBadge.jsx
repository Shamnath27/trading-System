import React from 'react'
import { Activity, Wifi, WifiOff, Clock } from 'lucide-react'

export const DataFreshnessBadge = ({ lastUpdated, isConnected = true, showTime = false }) => {
  const now = Date.now()
  const ageMs = lastUpdated ? now - lastUpdated : 999999

  let status = 'Live'
  let color = 'text-emerald-400'
  let dotColor = 'bg-emerald-400'
  let Icon = Wifi

  if (!isConnected && ageMs > 30000) {
    status = 'Offline'
    color = 'text-rose-400'
    dotColor = 'bg-rose-500'
    Icon = WifiOff
  } else if (ageMs > 60000) {
    status = 'Stale'
    color = 'text-slate-400'
    dotColor = 'bg-slate-500'
    Icon = Clock
  } else if (ageMs > 15000) {
    status = 'Delayed'
    color = 'text-amber-400'
    dotColor = 'bg-amber-400'
    Icon = Clock
  }

  const formattedTime = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null

  return (
    <div className="inline-flex items-center gap-1.5">
      {/* Plain status indicator — no pill, no ping animation */}
      <span className={`inline-flex items-center gap-1 text-[10px] font-mono ${color}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
        <Icon className="w-3 h-3" />
        <span>{status}</span>
      </span>
      {showTime && formattedTime && (
        <span className="text-[10px] text-slate-500 font-mono tracking-tight">
          {formattedTime}
        </span>
      )}
    </div>
  )
}

export default DataFreshnessBadge
