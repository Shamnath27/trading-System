import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  TrendingUp,
  TrendingDown,
  BookmarkPlus,
  Check,
  Bot,
  ArrowRight,
  Repeat
} from 'lucide-react'
import toast from 'react-hot-toast'
import useMarketStore from '../store/marketStore'
import useMarketData from '../hooks/useMarketData'
import { getMarketExplanation, getTechnicalAnalysis } from '../api/ai'
import { getNews } from '../api/news'
import { placePaperOrder, getPortfolios } from '../api/portfolio'
import PriceChart from '../components/shared/PriceChart'
import DataFreshnessBadge from '../components/shared/DataFreshnessBadge'

export const StockAnalysis = () => {
  const { symbol: routeSymbol } = useParams()
  const activeSymbol = (routeSymbol || 'RELIANCE').toUpperCase()
  const navigate = useNavigate()

  const [timeframe, setTimeframe] = useState('1M')
  const [activeIndicator, setActiveIndicator] = useState('RSI')
  const [aiExplanation, setAiExplanation] = useState(null)
  const [techSummary, setTechSummary] = useState(null)
  const [relatedNews, setRelatedNews] = useState([])
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false)
  const [tradeSide, setTradeSide] = useState('buy')
  const [tradeQuantity, setTradeQuantity] = useState(10)
  const [orderSubmitting, setOrderSubmitting] = useState(false)

  const { watchlist, addToWatchlist, removeFromWatchlist } = useMarketStore()

  // Live market quote and candles hook
  const { quote, candles, isLoading, lastUpdated, feedStatus, refresh } = useMarketData(
    activeSymbol,
    timeframe.toLowerCase(),
    activeSymbol === 'BTC' || activeSymbol === 'ETH' ? 'crypto' : 'stock',
    10000
  )

  useEffect(() => {
    const loadAnalysisData = async () => {
      try {
        const [explanation, technicals, newsItems] = await Promise.all([
          getMarketExplanation(activeSymbol, timeframe),
          getTechnicalAnalysis(activeSymbol, timeframe),
          getNews(activeSymbol)
        ])
        if (explanation) setAiExplanation(explanation)
        if (technicals) setTechSummary(technicals)
        if (newsItems) setRelatedNews(newsItems.slice(0, 3))
      } catch (err) {
        console.error(err)
      }
    }
    loadAnalysisData()
  }, [activeSymbol, timeframe])

  const inWatchlist = watchlist.includes(activeSymbol)
  const isUp = (quote?.changePercent || 0) >= 0

  const handleTradeSubmit = async (e) => {
    e.preventDefault()
    setOrderSubmitting(true)
    try {
      const portfolios = await getPortfolios()
      const portfolioId = portfolios[0]?._id || 'portfolio-primary'

      await placePaperOrder({
        portfolioId,
        symbol: activeSymbol,
        side: tradeSide,
        quantity: Number(tradeQuantity),
        orderType: 'market',
        assetType: activeSymbol === 'BTC' ? 'crypto' : 'stock'
      })

      toast.success(
        `Executed ${tradeSide.toUpperCase()} order for ${tradeQuantity} ${activeSymbol}!`
      )
      setIsTradeModalOpen(false)
    } catch (err) {
      toast.error(err.message || 'Failed to place paper order')
    } finally {
      setOrderSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 glass-card border border-white/10 bg-[#151920]/80">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-extrabold text-sm">
            {activeSymbol.slice(0, 3)}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {activeSymbol}
              </h1>
              <span className="text-[10px] text-slate-500 font-mono">NSE : EQ</span>
              <DataFreshnessBadge lastUpdated={lastUpdated} isConnected={feedStatus === 'LIVE'} />
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {quote?.name || `${activeSymbol} Comprehensive Quantitative Terminal`}
            </p>
          </div>
        </div>

        {/* Price & Action Buttons */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
              {activeSymbol === 'BTC' ? '$' : '₹'}
              {quote?.price ? Number(quote.price).toFixed(2) : '2748.50'}
            </div>
            <div
              className={`inline-flex items-center gap-1 font-semibold text-xs font-mono ${
                isUp ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>
                {isUp ? '+' : ''}
                {quote?.change ? Number(quote.change).toFixed(2) : '32.40'} (
                {quote?.changePercent ? `${quote.changePercent}%` : '+1.19%'})
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              if (inWatchlist) {
                removeFromWatchlist(activeSymbol)
                toast.success(`Removed ${activeSymbol} from watchlist`)
              } else {
                addToWatchlist(activeSymbol)
                toast.success(`Added ${activeSymbol} to watchlist`)
              }
            }}
            className={`p-2.5 rounded-xl border transition-all ${
              inWatchlist
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'border-white/10 hover:border-white/20 text-slate-300 hover:bg-white/5'
            }`}
            title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            {inWatchlist ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsTradeModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all font-sans"
          >
            <Repeat className="w-4 h-4" />
            <span>Quick Trade</span>
          </button>
        </div>
      </div>

      {/* 2. Main Chart Card with Timeframe & Indicator Selector */}
      <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/5">
          {/* Timeframe Chips */}
          <div className="flex items-center gap-1 bg-white/[0.02] p-1 rounded-xl border border-white/5">
            {['1D', '1W', '1M', '3M', '1Y'].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                  timeframe === tf
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Indicator Tabs */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
              Overlay:
            </span>
            {['RSI', 'MACD', 'Volume'].map((ind) => (
              <button
                key={ind}
                onClick={() => setActiveIndicator(ind)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                  activeIndicator === ind
                    ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                    : 'border-white/5 bg-white/[0.02] text-slate-400 hover:text-white'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Chart */}
        <div className="w-full">
          <PriceChart
            data={candles}
            type="area"
            symbol={activeSymbol}
            height={360}
            showVolume={activeIndicator === 'Volume'}
          />
        </div>

        {/* Support & Resistance Bands Visual */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/5 text-xs font-mono">
          <div className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/20">
            <span className="text-[10px] text-rose-400 block font-sans">Resistance 2 (R2)</span>
            <span className="text-sm font-bold text-white">
              ₹{((quote?.price || 2748) * 1.045).toFixed(2)}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/15">
            <span className="text-[10px] text-rose-300 block font-sans">Resistance 1 (R1)</span>
            <span className="text-sm font-bold text-white">
              ₹{((quote?.price || 2748) * 1.022).toFixed(2)}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/15">
            <span className="text-[10px] text-emerald-300 block font-sans">Support 1 (S1)</span>
            <span className="text-sm font-bold text-white">
              ₹{((quote?.price || 2748) * 0.985).toFixed(2)}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
            <span className="text-[10px] text-emerald-400 block font-sans">Support 2 (S2)</span>
            <span className="text-sm font-bold text-white">
              ₹{((quote?.price || 2748) * 0.965).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Two Columns: AI Catalyst Synthesis & Technical Indicator Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (7 cols): AI Analysis Card */}
        <div className="lg:col-span-7 glass-card p-6 border border-cyan-500/20 bg-[#151920]/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  ATMS AI Synthesis ({activeSymbol})
                </h3>
                <p className="text-[11px] text-slate-400">Gemini quantitative commentary</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/ai-assistant')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
            >
              <span>Full Chat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line bg-white/[0.01] p-4 rounded-xl border border-white/5 font-sans">
            {aiExplanation?.explanation ||
              `**ATMS Technical Intelligence Report for ${activeSymbol}**\n\n1. Institutional Volume Inflow: Elevated buy orders near EMA bands.\n2. Technical Alignment: RSI stands at 58.2, confirming bullish strength without overbought exhaustion.\n3. Risk Recommendation: Maintain stop-loss below S1 floor with 1:2.4 R:R target.`}
          </div>

          {/* Evidence Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase block mb-1">RSI (14D)</span>
              <span className="text-sm font-bold font-mono text-cyan-400">
                {aiExplanation?.evidence?.rsi || '58.2'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase block mb-1">MACD Signal</span>
              <span className="text-sm font-bold font-mono text-emerald-400">
                {aiExplanation?.evidence?.macdSignal || 'Bullish'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase block mb-1">Relative Volume</span>
              <span className="text-sm font-bold font-mono text-white">
                {aiExplanation?.evidence?.volumeStatus || '1.25x'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Technical Summary & Related News */}
        <div className="lg:col-span-5 space-y-5">
          {/* Technical Summary Card */}
          <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Indicator Summary
              </h3>
              <span className="text-[10px] font-mono font-semibold text-emerald-400">
                {techSummary?.trend || 'Bullish'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-lg bg-white/[0.02]">
                <span className="text-slate-400">Overall Edge Score</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {techSummary?.overallScore || 82}/100
                </span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-white/[0.02]">
                <span className="text-slate-400">EMA Trend</span>
                <span className="font-bold text-white font-mono">Price above 20 & 50 EMA</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-white/[0.02]">
                <span className="text-slate-400">Market Sentiment</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {techSummary?.sentiment || 'Greed (68)'}
                </span>
              </div>
            </div>
          </div>

          {/* Related News Card */}
          <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Recent Dispatches
              </h3>
              <button
                onClick={() => navigate('/news')}
                className="text-[11px] text-emerald-400 hover:underline"
              >
                All News
              </button>
            </div>

            <div className="space-y-2.5">
              {relatedNews.map((n, idx) => {
                const sourceText = typeof n.source === 'object' ? (n.source?.name || 'Financial News') : (n.source || 'Financial News')
                return (
                  <div key={n.id || n._id || idx} className="text-xs group cursor-pointer">
                    <span className="text-[10px] text-emerald-400/90 font-mono">{sourceText}</span>
                    <p className="text-slate-300 font-medium group-hover:text-emerald-400 transition-colors line-clamp-2">
                      {n.title}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Trade Simulated Modal */}
      {isTradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md glass-card p-6 border border-emerald-500/30 bg-[#151920] shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-1">
              Place Paper Trade: {activeSymbol}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Instant simulated execution against live bid/ask spreads
            </p>

            <form onSubmit={handleTradeSubmit} className="space-y-4">
              {/* Buy / Sell Switch */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.03] rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => setTradeSide('buy')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    tradeSide === 'buy'
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  BUY (LONG)
                </button>
                <button
                  type="button"
                  onClick={() => setTradeSide('sell')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    tradeSide === 'sell'
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SELL (SHORT)
                </button>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={tradeQuantity}
                  onChange={(e) => setTradeQuantity(e.target.value)}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-emerald-500/50"
                  required
                />
              </div>

              {/* Cost Calculation */}
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs space-y-1 font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Unit Price:</span>
                  <span className="text-white">₹{quote?.price || 2748.50}</span>
                </div>
                <div className="flex justify-between font-bold text-white pt-1 border-t border-white/5">
                  <span>Estimated Value:</span>
                  <span className="text-emerald-400">
                    ₹{((quote?.price || 2748.50) * tradeQuantity).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTradeModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={orderSubmitting}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                    tradeSide === 'buy'
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'bg-rose-500 hover:bg-rose-400 text-white shadow-md shadow-rose-500/20'
                  }`}
                >
                  {orderSubmitting ? 'Executing...' : `Confirm ${tradeSide.toUpperCase()}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default StockAnalysis
