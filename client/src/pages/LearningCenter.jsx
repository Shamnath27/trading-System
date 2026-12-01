import React, { useState } from 'react'
import {
  BookOpen,
  Search,
  Sparkles,
  TrendingUp,
  Shield,
  Layers,
  Coins,
  ArrowRight
} from 'lucide-react'

const TOPICS = [
  {
    id: 1,
    title: 'Introduction to Markets',
    icon: TrendingUp,
    badge: 'Beginner',
    desc: 'Understand orderbooks, market participants, bid-ask spreads, and liquidity dynamics in Indian exchanges.'
  },
  {
    id: 2,
    title: 'Technical Analysis Core',
    icon: Layers,
    badge: 'Intermediate',
    desc: 'Master trendlines, support/resistance zones, moving averages (EMA/SMA), RSI, and MACD divergence.'
  },
  {
    id: 3,
    title: 'Candlestick Pattern Masterclass',
    icon: BookOpen,
    badge: 'Intermediate',
    desc: 'Learn high-probability price action patterns including Engulfing, Morning Star, Pinbars, and Dojis.'
  },
  {
    id: 4,
    title: 'Quantitative Risk Management',
    icon: Shield,
    badge: 'Crucial',
    desc: 'Fixed-fractional capital allocation, Kelly criterion, maximum drawdown limitation, and Value at Risk (VaR).'
  },
  {
    id: 5,
    title: 'Modern Portfolio Theory',
    icon: Layers,
    badge: 'Advanced',
    desc: 'Asset covariance, efficient frontiers, Sharpe ratio optimization, and systemic vs unsystemic risk mitigation.'
  },
  {
    id: 6,
    title: 'Digital Assets & Crypto',
    icon: Coins,
    badge: 'Modern',
    desc: 'Bitcoin cycles, on-chain metrics, liquidity pools, stablecoins, and 24/7 decentralized market structures.'
  }
]

const GLOSSARY = [
  { term: 'Alpha', def: 'A measure of the active return on an investment compared to a market index or benchmark.' },
  { term: 'Beta', def: 'A measure of the volatility or systematic risk of a security compared to the broader market.' },
  { term: 'Bid-Ask Spread', def: 'The price difference between the highest price a buyer is willing to pay and the lowest price a seller is willing to accept.' },
  { term: 'Bollinger Bands', def: 'A technical analysis tool defined by a set of trendlines plotted two standard deviations away from a simple moving average.' },
  { term: 'Candlestick', def: 'A price chart display that shows the high, low, open, and close prices of a security for a specific period.' },
  { term: 'Drawdown', def: 'The peak-to-trough decline during a specific period for an investment or trading portfolio.' },
  { term: 'EMA (Exponential Moving Average)', def: 'A moving average that places a greater weight and significance on the most recent data points.' },
  { term: 'F&O (Futures and Options)', def: 'Derivatives contracts deriving value from an underlying security, traded heavily on the NSE.' },
  { term: 'Limit Order', def: 'An order to buy or sell a security at a specific price or better.' },
  { term: 'Market Order', def: 'An order to execute instantly at the prevailing market price.' },
  { term: 'MACD', def: 'Moving Average Convergence Divergence, a trend-following momentum indicator showing relationship between two EMAs.' },
  { term: 'NIFTY 50', def: 'The flagship benchmark index of the National Stock Exchange of India, representing 50 large-cap companies.' },
  { term: 'Paper Trading', def: 'Simulated trading using virtual capital to practice strategies without financial risk.' },
  { term: 'Price Action', def: 'The movement of a security’s price plotted over time, forming the basis of technical analysis.' },
  { term: 'Profit Factor', def: 'The gross profits divided by the gross losses over a defined trading sample.' },
  { term: 'RSI (Relative Strength Index)', def: 'A momentum oscillator that measures the speed and change of price movements between 0 and 100.' },
  { term: 'Risk-to-Reward Ratio', def: 'The expected profit of a trade relative to the potential loss if the stop loss is triggered.' },
  { term: 'SENSEX', def: 'The benchmark index of the Bombay Stock Exchange (BSE), tracking 30 blue-chip companies.' },
  { term: 'Sharpe Ratio', def: 'A ratio that describes how much excess return you receive for the extra volatility endured.' },
  { term: 'Slippage', def: 'The difference between the expected price of a trade and the price at which the trade is actually executed.' },
  { term: 'Stop Loss', def: 'An advance order placed to limit a loss on an existing open trade position.' },
  { term: 'Support & Resistance', def: 'Horizontal or sloped price levels where buying or selling interest has historically paused price trends.' },
  { term: 'Value at Risk (VaR)', def: 'A statistic that quantifies the extent of possible financial losses within a firm or portfolio over a specific time frame.' },
  { term: 'Volatility Index (India VIX)', def: 'A volatility indicator based on Nifty 50 options orderbook, measuring expected near-term market turbulence.' },
  { term: 'Volume Profile', def: 'An advanced charting indicator displaying the trading activity over a specified time period at specified price levels.' },
  { term: 'Win Rate', def: 'The percentage of executed trades that resulted in a positive financial return.' }
]

const SAMPLE_QUIZ = [
  {
    q: 'If you buy a stock at ₹2,000 with a Stop Loss at ₹1,950 and Target at ₹2,150, what is your Risk-to-Reward ratio?',
    options: ['1 : 1.5', '1 : 2.0', '1 : 3.0', '1 : 4.0'],
    correct: 2,
    explanation: 'Risk is ₹50 (2000-1950) and Reward is ₹150 (2150-2000). 150 / 50 = 3, so 1:3.0.'
  },
  {
    q: 'What does an RSI value above 70 traditionally indicate about an asset?',
    options: ['Asset is oversold', 'Asset is in extreme overbought territory', 'Trend reversal is guaranteed', 'Volume is zero'],
    correct: 1,
    explanation: 'RSI > 70 reflects strong momentum that may be entering overbought conditions.'
  },
  {
    q: 'Why is position sizing more critical than entry accuracy in trading longevity?',
    options: [
      'It guarantees 100% win rate',
      'It prevents catastrophic capital drawdowns during consecutive losing streaks',
      'It eliminates exchange transaction taxes',
      'It doubles market volatility'
    ],
    correct: 1,
    explanation: 'Disciplined sizing ensures that a normal cluster of losses does not ruin account equity.'
  },
  {
    q: 'What benchmark does India VIX measure volatility for?',
    options: ['BSE SENSEX', 'NSE NIFTY 50 Options', 'US S&P 500', 'Crude Oil Futures'],
    correct: 1,
    explanation: 'India VIX gauges the 30-day annualized expected volatility computed from NIFTY 50 options.'
  },
  {
    q: 'What is the primary benefit of paper trading on AITAMS?',
    options: [
      'Earning real dividends',
      'Testing quantitative strategies in live conditions without risking capital',
      'Getting guaranteed broker tips',
      'Avoiding internet connection needs'
    ],
    correct: 1,
    explanation: 'Paper trading bridges theory and real-time execution risk-free.'
  }
]

export const LearningCenter = () => {
  const [glossarySearch, setGlossarySearch] = useState('')
  const [quizActive, setQuizActive] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [quizFinished, setQuizFinished] = useState(false)

  const filteredGlossary = GLOSSARY.filter((g) => {
    if (!glossarySearch) return true
    const q = glossarySearch.toLowerCase()
    return g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)
  })

  const handleAnswerSelect = (optionIdx) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion]: optionIdx
    }))
  }

  const handleNextQuestion = () => {
    if (currentQuestion < SAMPLE_QUIZ.length - 1) {
      setCurrentQuestion((prev) => prev + 1)
    } else {
      setQuizFinished(true)
    }
  }

  const calculateScore = () => {
    let score = 0
    SAMPLE_QUIZ.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct) score++
    })
    return score
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="pb-2 border-b border-white/[0.04]">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Learning &amp; Quantitative Academy
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Master the fundamentals of quantitative market mechanics, technical patterns, and risk discipline
        </p>
      </div>

      {/* 1. Featured Topics (6 Cards) */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Core Curriculum Tracks
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOPICS.map((topic) => {
            const Icon = topic.icon
            return (
              <div
                key={topic.id}
                className="glass-card card-shine p-5 border border-white/10 bg-[#151920]/80 shadow-xl flex flex-col justify-between hover:border-emerald-500/30 transition-all group cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{topic.badge}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {topic.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-emerald-400">
                  <span>Explore Track</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 2. Interactive AI Trading Quiz */}
      <section className="glass-card p-6 border border-cyan-500/30 bg-[#151920]/90 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">ATMS Quantitative Knowledge Check</h3>
              <p className="text-xs text-slate-400">Test your mastery of risk-to-reward and indicator interpretation</p>
            </div>
          </div>
          {!quizActive && (
            <button
              onClick={() => {
                setQuizActive(true)
                setQuizFinished(false)
                setCurrentQuestion(0)
                setSelectedAnswers({})
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20 font-sans"
            >
              Start 5-Question Quiz
            </button>
          )}
        </div>

        {quizActive && !quizFinished && (
          <div className="space-y-4 max-w-2xl">
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>Question {currentQuestion + 1} of {SAMPLE_QUIZ.length}</span>
              <span>Score so far: {calculateScore()}</span>
            </div>

            <p className="text-sm font-bold text-white leading-relaxed">
              {SAMPLE_QUIZ[currentQuestion].q}
            </p>

            <div className="space-y-2 pt-2">
              {SAMPLE_QUIZ[currentQuestion].options.map((opt, idx) => {
                const isSelected = selectedAnswers[currentQuestion] === idx
                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswerSelect(idx)}
                    className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-semibold shadow-sm'
                        : 'border-white/5 bg-white/[0.02] text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleNextQuestion}
                disabled={selectedAnswers[currentQuestion] === undefined}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 disabled:opacity-50 font-sans shadow-md"
              >
                {currentQuestion === SAMPLE_QUIZ.length - 1 ? 'Finish Quiz' : 'Next Question'}
              </button>
            </div>
          </div>
        )}

        {quizFinished && (
          <div className="p-6 text-center space-y-3 animate-fade-in">
            <span className="text-3xl">🎉</span>
            <h4 className="text-lg font-bold text-white">Quiz Completed!</h4>
            <p className="text-sm text-emerald-400 font-mono font-bold">
              You scored {calculateScore()} out of {SAMPLE_QUIZ.length} correct (
              {((calculateScore() / SAMPLE_QUIZ.length) * 100).toFixed(0)}%)
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Consistent focus on disciplined risk-reward models and moving average confluence creates the quantitative foundation.
            </p>
            <button
              onClick={() => {
                setQuizActive(false)
                setQuizFinished(false)
              }}
              className="mt-3 px-5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white"
            >
              Close Assessment
            </button>
          </div>
        )}
      </section>

      {/* 3. Financial Glossary Search (30+ terms) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Quantitative Trading Glossary
            </h2>
            <p className="text-[11px] text-slate-500">Definitions of standard financial and systematic metrics</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-emerald-400" />
            <input
              type="text"
              value={glossarySearch}
              onChange={(e) => setGlossarySearch(e.target.value)}
              placeholder="Search terms (e.g. Alpha, VaR)..."
              className="w-full pl-9 pr-3 py-1.5 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
          {filteredGlossary.map((item) => (
            <div
              key={item.term}
              className="glass-card p-3.5 border border-white/5 bg-[#151920]/60 space-y-1"
            >
              <h4 className="text-xs font-bold text-emerald-400 font-mono">{item.term}</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{item.def}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default LearningCenter
