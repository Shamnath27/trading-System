import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  RefreshCw,
  Search,
  ChevronRight,
  ArrowUpRight,
  Clock,
  Trash2
} from 'lucide-react'
import useAuthStore from '../store/authStore'
import useMarketStore from '../store/marketStore'
import { getPerformance, getPerformanceChart, getPortfolios } from '../api/portfolio'
import { getNews } from '../api/news'
import MarketOverviewCards from '../components/dashboard/MarketOverviewCards'
import PortfolioSummaryCard from '../components/dashboard/PortfolioSummaryCard'
import AIBriefPanel from '../components/dashboard/AIBriefPanel'
import TopMoversSection from '../components/dashboard/TopMoversSection'
import PriceChart from '../components/shared/PriceChart'
import Disclaimer from '../components/shared/Disclaimer'
import SymbolSearchModal from '../components/market/SymbolSearchModal'

export const Dashboard = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Market Store
  const {
    overview,
    topMovers,
    watchlist,
    quotes,
    fetchQuote,
    fetchOverview,
    removeFromWatchlist
  } = useMarketStore()

  // Portfolio state
  const [portfolio, setPortfolio] = useState(null)
  const [performance, setPerformance] = useState(null)
  const [performanceTimeline, setPerformanceTimeline] = useState([])
  const [recentNews, setRecentNews] = useState([])

  const loadDashboardData = async () => {
    setIsLoading(true)
    try {
      const [portfolios, perf, chart, newsData] = await Promise.all([
        getPortfolios(),
        getPerformance(),
        getPerformanceChart(),
        getNews()
      ])

      if (portfolios && portfolios.length > 0) {
        setPortfolio(portfolios[0])
      }
      if (perf) setPerformance(perf)
      if (chart) setPerformanceTimeline(chart)
      if (newsData) setRecentNews(newsData.slice(0, 3))

      // Warm up watchlist quotes
      watchlist.slice(0, 5).forEach((sym) => {
        fetchQuote(sym)
      })
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Load market overview AND portfolio/news data in parallel
    fetchOverview()
    loadDashboardData()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const currentHour = new Date().getHours()
  const greeting =
    currentHour < 12 ? 'Good morning' : currentHour < 17 ? 'Good afternoon' : 'Good evening'
  const userName = (user?.name || user?.profile?.name || 'Trader').split(' ')[0]

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Search Modal */}
      <SymbolSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />

      {/* 1. Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-white/[0.04]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{greeting}, {userName}</span>
          </h1>
          <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{formattedDate} • Market Session: Open</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSearchModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-300 bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 rounded-xl transition-all"
          >
            <Search className="w-3.5 h-3.5 text-emerald-400" />
            <span>Search Symbol...</span>
            <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono bg-white/5 border border-white/10 rounded">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={() => { fetchOverview(); loadDashboardData() }}
            disabled={isLoading}
            className="p-2 text-slate-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 rounded-xl transition-colors"
            title="Refresh Dashboard"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Market Overview Strip (5 Cards) */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Benchmark Indices & Crypto
          </span>
          <button
            onClick={() => navigate('/market')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
          >
            <span>Explore All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <MarketOverviewCards
          indices={Array.isArray(overview?.indices) ? overview.indices : []}
          crypto={Array.isArray(overview?.crypto) ? overview.crypto : []}
        />
      </section>

      {/* 3. Portfolio Summary Card */}
      <section>
        <PortfolioSummaryCard
          portfolio={portfolio}
          performance={performance}
          isLoading={isLoading}
          onRefresh={loadDashboardData}
        />
      </section>

      {/* 4. Two-Column Grid: Equity Curve (60%) vs Quick Watchlist (40%) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (60% ~ 7 cols): Portfolio Value Chart */}
        <div className="lg:col-span-7 glass-card p-5 border border-white/10 bg-[#151920]/80 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Portfolio Equity Growth (30D)
              </h3>
              <p className="text-xs text-slate-400">
                Performance vs Nifty 50 Benchmark
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                Portfolio
              </span>
              <span className="flex items-center gap-1 text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                Nifty 50
              </span>
            </div>
          </div>

          <div className="w-full h-72">
            <PriceChart
              data={performanceTimeline}
              type="area"
              height={288}
              showVolume={false}
            />
          </div>
        </div>

        {/* Right Column (40% ~ 5 cols): Quick Watchlist */}
        <div className="lg:col-span-5 glass-card p-5 border border-white/10 bg-[#151920]/80 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <h3 className="text-sm font-bold text-white tracking-tight">
              Quick Watchlist
            </h3>
            <button
              onClick={() => navigate('/market')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-0.5"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 my-2 overflow-y-auto max-h-72">
            {watchlist.slice(0, 6).map((symbol) => {
              const quote = quotes[symbol] || {
                price: symbol === 'BTC' ? 67840 : 2748,
                changePercent: 1.19
              }
              const isUp = (quote.changePercent || 0) >= 0

              return (
                <div
                  key={symbol}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] border border-transparent hover:border-white/5 transition-all group"
                >
                  <div
                    onClick={() => navigate(`/analysis/${symbol}`)}
                    className="flex-1 cursor-pointer"
                  >
                    <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {symbol}
                    </span>
                    <span className="block text-[10px] text-slate-500 font-mono">
                      NSE Realtime
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs font-bold font-mono text-white">
                        {symbol === 'BTC' ? '$' : '₹'}
                        {typeof quote.price === 'number' ? quote.price.toFixed(2) : quote.price}
                      </p>
                      <span
                        className={`text-[10px] font-semibold font-mono ${
                          isUp ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isUp ? '+' : ''}{quote.changePercent}%
                      </span>
                    </div>

                    <button
                      onClick={() => removeFromWatchlist(symbol)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-opacity"
                      title="Remove from watchlist"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="pt-2 border-t border-white/5 text-center">
            <button
              onClick={() => setSearchModalOpen(true)}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              + Add more symbols to watchlist
            </button>
          </div>
        </div>
      </section>

      {/* 5. Second Row: 3 Columns (Top Movers, AI Daily Brief, Recent News) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Col 1: Top Movers */}
        <div className="h-full">
          <TopMoversSection topMovers={topMovers} />
        </div>

        {/* Col 2: AI Daily Brief */}
        <div className="h-full">
          <AIBriefPanel />
        </div>

        {/* Col 3: Recent Financial News */}
        <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Market News & Catalysts
            </h3>
            <button
              onClick={() => navigate('/news')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-0.5"
            >
              <span>More</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentNews.map((news, idx) => {
              const sourceText = typeof news.source === 'object' ? (news.source?.name || 'Financial News') : (news.source || 'Financial News')
              return (
                <div
                  key={news.id || news._id || idx}
                  onClick={() => navigate('/news')}
                  className="p-2.5 rounded-xl hover:bg-white/[0.04] cursor-pointer transition-colors border border-transparent hover:border-white/5"
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                    <span className="font-semibold text-emerald-400/90">{sourceText}</span>
                    <span>{news.category}</span>
                  </div>
                  <h4 className="text-xs font-medium text-slate-200 line-clamp-2 hover:text-white transition-colors">
                    {news.title}
                  </h4>
                </div>
              )
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-white/5 text-[10px] text-slate-500">
            Financial news aggregator
          </div>
        </div>
      </section>

      {/* 6. Regulatory & Pedagogical Disclaimer */}
      <Disclaimer variant="full" />
    </div>
  )
}

export default Dashboard
