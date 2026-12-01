import React, { useState, useEffect } from 'react'
import {
  Search,
  ExternalLink,
  Calendar,
  Filter,
  Clock
} from 'lucide-react'
import { getNews, getEconomicCalendar } from '../api/news'

export const News = () => {
  const [newsItems, setNewsItems] = useState([])
  const [calendarEvents, setCalendarEvents] = useState([])
  const [searchSymbol, setSearchSymbol] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [loading, setLoading] = useState(true)

  const categories = ['All', 'Markets', 'Economy', 'Crypto', 'Earnings', 'IPO', 'RBI']

  const loadData = async () => {
    setLoading(true)
    try {
      const [newsData, calData] = await Promise.all([
        getNews(searchSymbol, activeCategory),
        getEconomicCalendar()
      ])
      if (newsData) setNewsItems(newsData)
      if (calData) setCalendarEvents(calData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [searchSymbol, activeCategory])

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-white/[0.04]">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Market Intelligence &amp; Economic Radar
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Catalysts, macroeconomic announcements, earnings reports, and central bank developments
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
          <input
            type="text"
            value={searchSymbol}
            onChange={(e) => setSearchSymbol(e.target.value)}
            placeholder="Filter news by ticker (e.g. RELIANCE, TCS, BTC) or keyword..."
            className="w-full pl-11 pr-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 font-mono transition-all"
          />
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-semibold text-slate-500 mr-2 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                activeCategory === cat
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* News Grid (2 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {newsItems.map((item, idx) => {
          const isBullish = item.sentiment?.toLowerCase().includes('positive') || item.sentiment?.toLowerCase().includes('bullish')
          const sourceText = typeof item.source === 'object' ? (item.source?.name || 'Financial News') : (item.source || 'Financial News')

          return (
            <div
              key={item.id || item._id || idx}
              className="glass-card card-shine p-5 border border-white/10 bg-[#151920]/80 shadow-xl flex flex-col justify-between hover:border-emerald-500/30 transition-all group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-[11px] font-mono">{sourceText}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400 text-[10px]">{item.category}</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase ${
                      isBullish ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {item.sentiment || 'Neutral'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-100 group-hover:text-emerald-400 transition-colors leading-snug">
                  {item.title}
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(item.publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </span>

                <a
                  href={item.url || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <span>Dispatch Brief</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )
        })}
      </div>

      {/* Economic Calendar Section */}
      <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden mt-8">
        <div className="p-4 border-b border-white/10 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Upcoming Economic Releases & Key Market Events
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Scheduled Date</th>
                <th className="py-3 px-4">Volatility Impact</th>
                <th className="py-3 px-4 text-right">Consensus Expected</th>
                <th className="py-3 px-4 text-right">Previous Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {calendarEvents.map((evt, idx) => (
                <tr key={idx} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-bold text-white">{evt.event}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{evt.date}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase ${
                        evt.impact === 'High' ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    >
                      {evt.impact}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-300">{evt.expected}</td>
                  <td className="py-3 px-4 text-right font-mono text-slate-500">{evt.previous}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default News
