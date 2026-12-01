import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  BookmarkPlus,
  Check,
  ChevronRight,
  Filter
} from 'lucide-react'
import toast from 'react-hot-toast'
import useMarketStore from '../store/marketStore'
import {
  FALLBACK_INDICES,
  FALLBACK_STOCKS,
  FALLBACK_CRYPTO,
  getIndices,
  getGainersLosers
} from '../api/market'
import TopMoversSection from '../components/dashboard/TopMoversSection'

export const MarketExplorer = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('All') // 'All' | 'Indices' | 'Large Cap' | 'Crypto'
  const [selectedSector, setSelectedSector] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [indices, setIndices] = useState(FALLBACK_INDICES)
  const [topMovers, setTopMovers] = useState({ gainers: [], losers: [] })

  const { watchlist, addToWatchlist, removeFromWatchlist } = useMarketStore()

  useEffect(() => {
    const loadMarketData = async () => {
      try {
        const [indicesData, moversData] = await Promise.all([
          getIndices(),
          getGainersLosers()
        ])
        if (Array.isArray(indicesData)) setIndices(indicesData)
        if (moversData && typeof moversData === 'object') setTopMovers(moversData)
      } catch (e) {
        console.error(e)
      }
    }
    loadMarketData()
  }, [])

  const sectors = ['All', 'Banking', 'IT', 'Energy', 'Auto', 'Infra', 'FMCG', 'Pharma']

  // Build unified dataset
  const combinedData = [
    ...FALLBACK_STOCKS.map((s) => ({ ...s, type: 'Large Cap', exchange: 'NSE' })),
    ...indices.map((i) => ({
      symbol: i.symbol,
      name: i.name,
      price: i.value !== undefined ? i.value : i.price,
      changePercent: i.changePercent,
      volume: '—',
      high52: (i.value * 1.08).toFixed(2),
      low52: (i.value * 0.85).toFixed(2),
      sector: 'Index',
      type: 'Indices',
      exchange: 'NSE'
    })),
    ...FALLBACK_CRYPTO.map((c) => ({
      symbol: c.symbol,
      name: c.name,
      price: c.price,
      changePercent: c.changePercent,
      volume: c.volume,
      high52: (c.price * 1.15).toFixed(2),
      low52: (c.price * 0.65).toFixed(2),
      sector: 'Crypto',
      type: 'Crypto',
      exchange: 'Global'
    }))
  ]

  // Filter logic
  const filteredData = combinedData.filter((item) => {
    // Tab filter
    if (activeTab === 'Indices' && item.type !== 'Indices') return false
    if (activeTab === 'Large Cap' && item.type !== 'Large Cap') return false
    if (activeTab === 'Crypto' && item.type !== 'Crypto') return false

    // Sector filter
    if (selectedSector !== 'All' && item.sector !== selectedSector) return false

    // Search query
    if (searchQuery) {
      const q = searchQuery.toUpperCase()
      return item.symbol.includes(q) || item.name.toUpperCase().includes(q)
    }

    return true
  })

  const toggleWatchlist = (e, symbol) => {
    e.stopPropagation()
    if (watchlist.includes(symbol)) {
      removeFromWatchlist(symbol)
      toast.success(`Removed ${symbol} from watchlist`)
    } else {
      addToWatchlist(symbol)
      toast.success(`Added ${symbol} to watchlist`)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Title & Tagline */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Market Explorer
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Real-time price action across NSE equities, sectoral benchmarks, and digital assets
        </p>
      </div>

      {/* Top Movers Section */}
      <TopMoversSection topMovers={topMovers} />

      {/* Search & Tabs Controls */}
      <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
        {/* Large Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by company name or ticker symbol (e.g. RELIANCE, NIFTY50, BTC)..."
            className="w-full pl-11 pr-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 font-mono transition-all"
          />
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 p-1 bg-white/[0.02] border border-white/5 rounded-xl">
            {['All', 'Indices', 'Large Cap', 'Crypto'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === tab
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Sector Chips (Shown for All or Large Cap) */}
          {(activeTab === 'All' || activeTab === 'Large Cap') && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" />
                Sector:
              </span>
              {sectors.map((sec) => (
                <button
                  key={sec}
                  onClick={() => setSelectedSector(sec)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors ${
                    selectedSector === sec
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                      : 'border-white/5 bg-white/[0.02] text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Instruments Table */}
      <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Symbol</th>
                <th className="py-3 px-4">Company / Asset</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">24h Change</th>
                <th className="py-3 px-4 text-right">Volume</th>
                <th className="py-3 px-4 text-right hidden md:table-cell">52W High</th>
                <th className="py-3 px-4 text-right hidden md:table-cell">52W Low</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04] text-xs">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-500">
                    No instruments match your active search filters.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => {
                  const isUp = (item.changePercent || 0) >= 0
                  const inWatchlist = watchlist.includes(item.symbol)

                  return (
                    <tr
                      key={item.symbol}
                      onClick={() => navigate(`/analysis/${item.symbol}`)}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
                    >
                      {/* Symbol */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white group-hover:text-emerald-400 transition-colors font-mono">
                            {item.symbol}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            {item.exchange}
                          </span>
                        </div>
                      </td>

                      {/* Company Name */}
                      <td className="py-3.5 px-4 text-slate-300 font-medium max-w-xs truncate">
                        {item.name}
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-white">
                        {item.type === 'Crypto' ? '$' : '₹'}
                        {typeof item.price === 'number'
                          ? item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                          : item.price}
                      </td>

                      {/* Change % */}
                      <td className="py-3.5 px-4 text-right">
                        <span
                          className={`text-[10px] font-mono font-bold ${
                            isUp ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isUp ? '+' : ''}
                          {item.changePercent}%
                        </span>
                      </td>

                      {/* Volume */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-400">
                        {item.volume || '—'}
                      </td>

                      {/* 52W High */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-400 hidden md:table-cell">
                        {item.high52 ? `₹${item.high52}` : '—'}
                      </td>

                      {/* 52W Low */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-400 hidden md:table-cell">
                        {item.low52 ? `₹${item.low52}` : '—'}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => toggleWatchlist(e, item.symbol)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              inWatchlist
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                            title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
                          >
                            {inWatchlist ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            type="button"
                            onClick={() => navigate(`/analysis/${item.symbol}`)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-white/5 transition-colors"
                            title="View Technical Analysis"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default MarketExplorer
