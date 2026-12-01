import React from 'react'
import { AlertTriangle, ShieldAlert, X } from 'lucide-react'

export const Disclaimer = ({ variant = 'banner', isOpen = false, onClose }) => {
  if (variant === 'banner') {
    return (
      <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium bg-amber-500/10 border-t border-amber-500/20 text-amber-400">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
        <span className="truncate">
          Educational purposes only. Not investment advice. Real-money risks apply.
        </span>
      </div>
    )
  }

  if (variant === 'modal') {
    if (!isOpen) return null
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
        <div className="w-full max-w-lg p-6 glass-card border-amber-500/30 bg-[#151920] shadow-2xl relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-4 text-amber-400">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Regulatory & Risk Disclaimer</h3>
              <p className="text-xs text-amber-400/80">ATMS Simulated Trading & Analytics Platform</p>
            </div>
          </div>
          <div className="space-y-3 text-xs text-slate-300 leading-relaxed max-h-72 overflow-y-auto pr-1">
            <p>
              <strong>1. Educational & Simulation Use Only:</strong> ATMS (AI Trading Assistant Management System) is an educational, research, and simulated paper-trading platform. It does NOT provide registered investment advisory or stock broking services.
            </p>
            <p>
              <strong>2. Not SEBI Registered Advice:</strong> Signals, AI-generated technical patterns, and risk-reward ratios are algorithmic estimations and do not constitute solicitation to buy or sell securities.
            </p>
            <p>
              <strong>3. Market Volatility:</strong> Past simulated performance is no guarantee of future trading outcomes. Financial markets involve substantial capital risk.
            </p>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 text-sm font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all font-medium"
            >
              I Understand & Acknowledge
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Full variant (used in pages or footer cards)
  return (
    <div className="p-4 glass rounded-xl border-amber-500/20 bg-amber-500/5 text-slate-300 text-xs leading-relaxed flex items-start gap-3">
      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
      <div>
        <h4 className="font-semibold text-amber-400 mb-1">Notice: Simulated Paper Trading Platform</h4>
        <p>
          ATMS is designed strictly for quantitative research, skill building, and market simulation. No live funds are handled. Market data may be delayed or synthetically enhanced for pedagogical scenarios.
        </p>
      </div>
    </div>
  )
}

export default Disclaimer
