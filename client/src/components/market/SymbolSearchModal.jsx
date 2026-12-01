import React, { useState, useEffect, useRef } from 'react'
import { Search, X, TrendingUp, Globe, Coins, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { searchInstruments } from '../../api/market'

export const SymbolSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
      loadResults('')
    } else {
      setQuery('')
    }
  }, [isOpen])

  const loadResults = async (q) => {
    setLoading(true)
    try {
      const data = await searchInstruments(q)
      setResults(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const val = e.target.value
    setQuery(val)
    loadResults(val)
  }

  const handleSelect = (symbol) => {
    navigate(`/analysis/${symbol}`)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-xl glass-card border border-white/10 bg-[#111318]/95 rounded-2xl shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <Search className="w-5 h-5 text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="Search stocks (RELIANCE, INFY), indices (NIFTY50), crypto (BTC)..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('')
                loadResults('')
              }}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-white/5 rounded-md"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-white/[0.04]">
          {loading ? (
            <div className="p-6 text-center text-xs text-slate-500 animate-pulse">
              Searching instruments...
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No instruments found matching "{query}".
            </div>
          ) : (
            results.map((item) => {
              const isCrypto = item.type === 'crypto'
              const isIndex = item.type === 'index'

              return (
                <div
                  key={item.symbol}
                  onClick={() => handleSelect(item.symbol)}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-white/[0.04] cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        isCrypto
                          ? 'bg-amber-500/15 text-amber-400'
                          : isIndex
                          ? 'bg-cyan-500/15 text-cyan-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {isCrypto ? (
                        <Coins className="w-4 h-4" />
                      ) : isIndex ? (
                        <Globe className="w-4 h-4" />
                      ) : (
                        <TrendingUp className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                          {item.symbol}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500 uppercase">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate max-w-xs">
                        {item.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 group-hover:text-emerald-400 transition-colors">
                    <span className="text-[11px] hidden sm:inline">Analyze</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-white/[0.02] border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
          <span>Tip: Click any symbol to open live AI technical analysis</span>
          <span className="font-mono">ATMS Engine</span>
        </div>
      </div>
    </div>
  )
}

export default SymbolSearchModal
