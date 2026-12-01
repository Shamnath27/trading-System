import React, { useState, useEffect } from 'react'
import {
  Plus,
  Star,
  Bot,
  Search,
  Calendar as CalendarIcon,
  Smile,
  Frown,
  Meh,
  Zap
} from 'lucide-react'
import toast from 'react-hot-toast'
import {
  getJournalEntries,
  createJournalEntry,
  getJournalStats
} from '../api/journal'

export const Journal = () => {
  const [entries, setEntries] = useState([])
  const [stats, setStats] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [aiAnalysisModal, setAiAnalysisModal] = useState(false)

  // Form State
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [strategy, setStrategy] = useState('Breakout Momentum')
  const [selectedEmotion, setSelectedEmotion] = useState('confident')
  const [mistakes, setMistakes] = useState('')
  const [lessons, setLessons] = useState('')
  const [rating, setRating] = useState(4)
  const [isSaving, setIsSaving] = useState(false)

  const loadJournal = async () => {
    try {
      const [list, st] = await Promise.all([
        getJournalEntries(),
        getJournalStats()
      ])
      if (list) setEntries(list)
      if (st) setStats(st)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadJournal()
  }, [])

  const handleSaveEntry = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    setIsSaving(true)
    try {
      const newEntry = await createJournalEntry({
        title,
        content,
        strategy,
        emotions: [selectedEmotion],
        mistakes,
        lessons,
        rating
      })
      toast.success('Journal entry recorded!')
      setIsFormOpen(false)
      setTitle('')
      setContent('')
      setMistakes('')
      setLessons('')
      loadJournal()
    } catch (err) {
      toast.error('Failed to save journal entry')
    } finally {
      setIsSaving(false)
    }
  }

  const emotions = [
    { label: 'confident', icon: Smile, color: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'calm', icon: Meh, color: 'text-cyan-400 bg-cyan-500/10' },
    { label: 'fearful', icon: Frown, color: 'text-rose-400 bg-rose-500/10' },
    { label: 'greedy', icon: Zap, color: 'text-amber-400 bg-amber-500/10' }
  ]

  const filteredEntries = entries.filter((e) => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      e.title.toLowerCase().includes(q) ||
      e.content.toLowerCase().includes(q) ||
      e.strategy?.toLowerCase().includes(q)
    )
  })

  // Simulated calendar dates for active trading days
  const calendarDays = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1
    const hasTrade = [2, 5, 8, 12, 15, 18, 22, 26, 29].includes(day)
    const isWin = [5, 8, 15, 22, 26, 29].includes(day)
    return { day, hasTrade, isWin }
  })

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-white/[0.04]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Trading Journal
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Reflect on trade execution psychology, error patterns, and quantitative discipline
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiAnalysisModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition-all font-sans"
          >
            <Bot className="w-4 h-4" />
            <span>AI Pattern Detection</span>
          </button>

          <button
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 transition-all font-sans"
          >
            <Plus className="w-4 h-4" />
            <span>New Journal Log</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left (Calendar & Stats) vs Right (Entries & Form) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left (4 cols): Trading Calendar & Psychology Stats */}
        <div className="lg:col-span-4 space-y-5">
          {/* Calendar View */}
          <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <CalendarIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span>Trade Calendar (Oct 2026)</span>
              </h3>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <span key={i} className="text-[10px] text-slate-500 font-mono py-1">
                  {d}
                </span>
              ))}
              {calendarDays.map((cd) => (
                <div
                  key={cd.day}
                  className={`h-8 rounded-lg flex items-center justify-center font-mono text-[11px] border transition-colors ${
                    cd.hasTrade
                      ? cd.isWin
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                        : 'bg-rose-500/20 border-rose-500/40 text-rose-300 font-bold'
                      : 'bg-white/[0.01] border-white/5 text-slate-400'
                  }`}
                >
                  {cd.day}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-white/5 font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-emerald-400" /> Profitable Day
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-rose-400" /> Loss Day
              </span>
            </div>
          </div>

          {/* Psychology / Stats Overview */}
          <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-3 text-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white pb-2 border-b border-white/5">
              Discipline Metrics
            </h3>
            <div className="flex justify-between py-1 border-b border-white/[0.04]">
              <span className="text-slate-400">Total Recorded Entries</span>
              <span className="font-mono font-bold text-white">{stats?.totalEntries || 24}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/[0.04]">
              <span className="text-slate-400">Execution Quality Rating</span>
              <span className="font-mono font-bold text-emerald-400">
                {stats?.averageRating || 4.2} / 5.0
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/[0.04]">
              <span className="text-slate-400">Dominant Emotion</span>
              <span className="text-xs font-mono font-semibold text-emerald-400">Confident (72%)</span>
            </div>
          </div>
        </div>

        {/* Right (8 cols): Entries List & Form */}
        <div className="lg:col-span-8 space-y-5">
          {/* New Entry Form (Expandable) */}
          {isFormOpen && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-[#151920]/95 shadow-2xl rounded-2xl animate-slide-up space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h3 className="text-sm font-bold text-white">Record New Trade Retrospective</h3>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleSaveEntry} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Entry Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. INFY breakout trade at 1880 resistance"
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500/50"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Strategy Tag
                    </label>
                    <select
                      value={strategy}
                      onChange={(e) => setStrategy(e.target.value)}
                      className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white focus:outline-none"
                    >
                      <option value="Breakout Momentum" className="bg-[#151920]">Breakout Momentum</option>
                      <option value="Support Reversal" className="bg-[#151920]">Support Reversal</option>
                      <option value="EMA Pullback" className="bg-[#151920]">EMA Pullback</option>
                      <option value="Mean Reversion" className="bg-[#151920]">Mean Reversion</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Execution Discipline (Rating)
                    </label>
                    <div className="flex items-center gap-1.5 pt-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setRating(star)}
                          className={`p-1 ${rating >= star ? 'text-amber-400' : 'text-slate-600'}`}
                        >
                          <Star className="w-4 h-4 fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Emotion Chips */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Psychological State
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {emotions.map((em) => {
                      const Icon = em.icon
                      const isSel = selectedEmotion === em.label
                      return (
                        <button
                          type="button"
                          key={em.label}
                          onClick={() => setSelectedEmotion(em.label)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                            isSel
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                              : 'border-white/5 bg-white/[0.02] text-slate-400 hover:text-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span className="capitalize">{em.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Trade Reflection & Execution Details
                  </label>
                  <textarea
                    rows="3"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Describe market context, setup confirmation, execution speed, and whether plan was followed..."
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Mistakes Identified
                    </label>
                    <input
                      type="text"
                      value={mistakes}
                      onChange={(e) => setMistakes(e.target.value)}
                      placeholder="e.g. Moved stop loss too early"
                      className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Key Takeaway / Lesson
                    </label>
                    <input
                      type="text"
                      value={lessons}
                      onChange={(e) => setLessons(e.target.value)}
                      placeholder="e.g. Wait for 15-min candle confirmation"
                      className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-sans shadow-md shadow-emerald-500/20"
                  >
                    {isSaving ? 'Saving...' : 'Save Retrospective'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search & Filter Bar */}
          <div className="glass-card p-3 border border-white/10 bg-[#151920]/80 flex items-center gap-3">
            <Search className="w-4 h-4 text-emerald-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter journal entries by keyword, ticker, or strategy..."
              className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          {/* Journal Entries Stream */}
          <div className="space-y-4">
            {filteredEntries.map((item) => (
              <div
                key={item._id}
                className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl space-y-3 relative group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono text-slate-400">{item.strategy}</span>
                      {item.emotions?.map((em, i) => (
                        <span key={i} className="text-[10px] text-slate-500 capitalize font-mono">
                          {em}
                        </span>
                      ))}
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: item.rating || 4 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">{item.content}</p>

                {(item.mistakes || item.lessons) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/5 text-[11px]">
                    {item.mistakes && (
                      <div className="text-rose-400">
                        <strong className="block text-slate-500 uppercase text-[9px]">Mistake:</strong>
                        <span>{item.mistakes}</span>
                      </div>
                    )}
                    {item.lessons && (
                      <div className="text-emerald-400">
                        <strong className="block text-slate-500 uppercase text-[9px]">Lesson:</strong>
                        <span>{item.lessons}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Patterns Modal */}
      {aiAnalysisModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg glass-card p-6 border border-cyan-500/30 bg-[#151920] shadow-2xl relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  AI Trading Behavior Synthesis
                </h3>
                <p className="text-xs text-slate-400">Gemini psychological pattern analyzer</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed max-h-80 overflow-y-auto pr-1">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                <strong className="block font-bold mb-1">Key Strength: Strict Risk Discipline</strong>
                Trades tagged with "Support Reversal" yielded an 82% win rate when execution discipline was rated 4 or 5 stars.
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
                <strong className="block font-bold mb-1">Common Pitfall: Premature Target Profit Taking</strong>
                In 3 out of 5 breakout trades, exit was triggered before reaching Target 2 due to minor intraday retracements.
              </div>
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                <strong className="block font-bold mb-1">Actionable Recommendation</strong>
                Use an automated trailing ATR stop rather than manual limit exits to capture extended momentum moves.
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setAiAnalysisModal(false)}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-sans"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Journal
