import React, { useState, useEffect } from 'react'
import { Bot, RefreshCw, ChevronRight, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getDailyBrief } from '../../api/ai'

export const AIBriefPanel = () => {
  const [brief, setBrief] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const fetchBrief = async () => {
    setLoading(true)
    try {
      const data = await getDailyBrief()
      setBrief(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBrief()
  }, [])

  return (
    <div className="glass-card p-5 h-full flex flex-col justify-between border border-cyan-500/20 bg-gradient-to-br from-[#151920]/80 via-[#111318]/90 to-[#0d0f14]/80 shadow-xl relative overflow-hidden">
      {/* Background cyan subtle glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                AI Daily Market Brief
              </h3>
            </div>
          </div>
          <button
            onClick={fetchBrief}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
            title="Refresh AI Analysis"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="space-y-2.5 py-2 animate-pulse">
            <div className="h-4 bg-white/5 rounded w-3/4" />
            <div className="h-3 bg-white/5 rounded w-full" />
            <div className="h-3 bg-white/5 rounded w-5/6" />
            <div className="h-3 bg-white/5 rounded w-2/3" />
          </div>
        ) : (
          <div className="space-y-3 text-xs leading-relaxed">
            <p className="text-slate-300 line-clamp-4">
              {brief?.macroSummary || 'Domestic markets hold bullish momentum with sustained institutional liquidity. Technical indicators favor large-cap outperformance.'}
            </p>

            {/* Key Catalysts bullet chips */}
            {brief?.keyCatalysts && (
              <div className="pt-2 border-t border-white/5 space-y-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Top Catalysts Today:
                </span>
                {brief.keyCatalysts.slice(0, 2).map((cat, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                    <Zap className="w-3 h-3 text-cyan-400 shrink-0 mt-0.5" />
                    <span className="truncate">{cat}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Link to AI Assistant */}
      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
        <span className="text-[10px] text-slate-500 font-mono">
          Gemini AI · Daily Brief
        </span>
        <button
          onClick={() => navigate('/ai-assistant')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          <span>Ask Copilot</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

export default AIBriefPanel
