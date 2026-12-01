import React, { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Search,
  ChevronRight,
  BookMarked,
  Award,
  Layers,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const LearningPage = () => {
  const [activeTab, setActiveTab] = useState('articles'); // 'articles' | 'quiz' | 'glossary'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [glossarySearch, setGlossarySearch] = useState('');

  // 20 Pre-written Educational Articles
  const articles = [
    {
      id: 1,
      category: 'Basics',
      title: 'What is a Stock and Share Ownership?',
      level: 'Beginner',
      readTime: '4 min',
      summary: 'Understanding fractional equity ownership, common stock versus preferred shares, and dividend rights.',
      content:
        'A stock represents a claim on part of a corporation’s assets and earnings. When you buy a share of Reliance or TCS on the National Stock Exchange, you become a partial owner. Investors realize returns via capital appreciation (selling at a higher price) and regular dividends declared by the board of directors.',
    },
    {
      id: 2,
      category: 'Basics',
      title: 'How the NSE and Clearing Corporations Operate',
      level: 'Beginner',
      readTime: '5 min',
      summary: 'Order books, continuous matching algorithms, market makers, and T+1 settlement cycles in India.',
      content:
        'The National Stock Exchange of India (NSE) functions via an automated electronic order book (NEAT) where buy and sell orders are matched by price-time priority. Clearing corporations (NSE Clearing Ltd) act as the central counterparty, guaranteeing trade settlement on a standard T+1 rolling basis to eliminate default counterparty risk.',
    },
    {
      id: 3,
      category: 'Basics',
      title: 'Market Orders vs Limit Orders Explained',
      level: 'Beginner',
      readTime: '3 min',
      summary: 'How order execution mechanics differ between guaranteed speed and guaranteed price.',
      content:
        'A Market Order executes immediately at the prevailing best bid or ask in the order book, which may incur slippage during volatile moments. A Limit Order sets a boundary price at which you are willing to transact, ensuring you never pay more or sell for less than your threshold.',
    },
    {
      id: 4,
      category: 'Basics',
      title: 'Understanding Bid, Ask, and the Spread',
      level: 'Beginner',
      readTime: '4 min',
      summary: 'Liquidity measurement through order book depth and bid-ask spreads.',
      content:
        'The Bid is the highest price buyers are willing to pay, while the Ask is the lowest price sellers will accept. The difference is the Spread. High liquidity stocks like Nifty heavyweights have tight spreads of 5 to 10 paise, minimizing transaction cost drag.',
    },
    {
      id: 5,
      category: 'Technical Analysis',
      title: 'What is the Relative Strength Index (RSI)?',
      level: 'Intermediate',
      readTime: '6 min',
      summary: 'Calculation, overbought/oversold boundaries, and hidden divergence identification.',
      content:
        'Developed by J. Welles Wilder, the RSI is a momentum oscillator measured on an 0 to 100 scale. Traditional thresholds use 70 for overbought and 30 for oversold. More importantly, divergence—when price sets a higher high while RSI prints a lower high—often provides early warning of impending structural reversals.',
    },
    {
      id: 6,
      category: 'Technical Analysis',
      title: 'MACD Indicator: Fast Lines and Signal Lines',
      level: 'Intermediate',
      readTime: '5 min',
      summary: 'Trading trend convergence, zero-line transitions, and histogram momentum bars.',
      content:
        'The Moving Average Convergence Divergence (MACD) plots the relationship between the 12-day and 26-day exponential moving averages. The 9-day EMA acts as the signal line. Crossovers below the zero line often denote beginning uptrends, while divergence on histogram bars reveals waning momentum.',
    },
    {
      id: 7,
      category: 'Technical Analysis',
      title: 'Mastering Candlestick Anatomy and Reversal Signals',
      level: 'Beginner',
      readTime: '7 min',
      summary: 'Hammers, Shooting Stars, Engulfing bars, and Dojis decoded.',
      content:
        'Candlesticks illustrate the battle between buyers and sellers within a fixed duration. A Hammer at the bottom of a downtrend with a long lower wick shows buyers rejecting lower prices. A Bearish Engulfing candle after a prolonged rally signals institutional supply overpowering retail bids.',
    },
    {
      id: 8,
      category: 'Technical Analysis',
      title: 'Bollinger Bands: Standard Deviation Volatility Envelopes',
      level: 'Intermediate',
      readTime: '5 min',
      summary: 'Mean reversion, standard deviation squeezes, and volatility expansions.',
      content:
        'Bollinger Bands consist of a 20-period simple moving average enveloped by upper and lower bands positioned 2 standard deviations away. A "Bollinger Squeeze"—when bands contract tightly—indicates impending explosive volatility.',
    },
    {
      id: 9,
      category: 'Technical Analysis',
      title: 'Support and Resistance: Identifying Institutional Liquidity',
      level: 'Beginner',
      readTime: '6 min',
      summary: 'Horizontal pivots, swing highs/lows, and polarity transitions.',
      content:
        'Support represents a price zone where buying interest is strong enough to halt declines. Resistance is the ceiling where supply exceeds demand. When a resistance level is decisively broken on high volume, it flips polarity and serves as future support.',
    },
    {
      id: 10,
      category: 'Technical Analysis',
      title: 'Volume Weighted Average Price (VWAP) for Intraday Traders',
      level: 'Intermediate',
      readTime: '6 min',
      summary: 'Institutional benchmarks, value zones, and intraday retest setups.',
      content:
        'VWAP measures the average price an instrument has traded at throughout the day, weighted by volume. Institutional algorithms use VWAP as a liquidity benchmark. Trading above VWAP indicates institutional buyers are dominant, while below VWAP signals prevailing selling pressure.',
    },
    {
      id: 11,
      category: 'Fundamental Analysis',
      title: 'Deciphering the Price to Earnings (P/E) Ratio',
      level: 'Beginner',
      readTime: '5 min',
      summary: 'Trailing vs forward P/E, industry comparisons, and valuation premiums.',
      content:
        'The P/E ratio measures a company’s share price relative to its earnings per share (EPS). While a low P/E may suggest undervaluation, it could also indicate declining growth fundamentals. Always compare a company’s P/E against its sector median and historical 5-year averages.',
    },
    {
      id: 12,
      category: 'Fundamental Analysis',
      title: 'Return on Equity (ROE) and Return on Capital Employed (ROCE)',
      level: 'Intermediate',
      readTime: '6 min',
      summary: 'Capital allocation efficiency, DuPont analysis, and leverage impact.',
      content:
        'ROE reveals how efficiently management utilizes shareholder equity to generate profits, while ROCE evaluates total capital employed including debt. Consistently high ROCE (> 20%) over 5+ years is a hallmark of strong economic moats in Indian industry.',
    },
    {
      id: 13,
      category: 'Fundamental Analysis',
      title: 'Reading the Free Cash Flow (FCF) Statement',
      level: 'Advanced',
      readTime: '7 min',
      summary: 'Operating cash flow, capital expenditures (CapEx), and accounting earnings quality.',
      content:
        'Accounting net income can be distorted by non-cash accruals and depreciation. Free Cash Flow (Operating Cash Flow minus Capital Expenditures) reflects the actual cold, hard cash available to pay dividends, repurchase shares, or reinvest in high-return assets without borrowing.',
    },
    {
      id: 14,
      category: 'Risk Management',
      title: 'The 1% Risk Rule and Capital Preservation',
      level: 'Beginner',
      readTime: '5 min',
      summary: 'Preventing catastrophic account drawdowns through fixed fractional sizing.',
      content:
        'The cardinal rule of professional trading: never risk more than 1% to 2% of total trading equity on a single idea. If your capital is ₹5,00,000, your maximum loss on any stopped trade must never exceed ₹5,000. This ensures you can endure a streak of 10 consecutive losses with less than a 10% overall drawdown.',
    },
    {
      id: 15,
      category: 'Risk Management',
      title: 'Calculating Position Size from Stop Loss Distance',
      level: 'Intermediate',
      readTime: '6 min',
      summary: 'Formulas for share size matching your stop loss dollar amount.',
      content:
        'Position Size = (Account Value × Risk %) ÷ (Entry Price - Stop Loss Price). For instance, if risking ₹5,000 with Entry at ₹1,000 and Stop at ₹975 (₹25 risk per share), you buy exactly 200 shares. Sizing should never be an arbitrary round number.',
    },
    {
      id: 16,
      category: 'Risk Management',
      title: 'Understanding Asymmetric Risk-to-Reward (R:R)',
      level: 'Beginner',
      readTime: '4 min',
      summary: 'Why trade expectancy outweighs win rate in longevity.',
      content:
        'A trader with a 40% win rate can be highly profitable if their average winner is 3x their average loser (1:3 R:R). Over 10 trades: 4 wins × ₹3,000 = +₹12,000, 6 losses × ₹1,000 = -₹6,000, resulting in a net profit of +₹6,000 despite losing 60% of trades.',
    },
    {
      id: 17,
      category: 'Risk Management',
      title: 'Value at Risk (VaR) and Maximum Drawdown Defined',
      level: 'Advanced',
      readTime: '7 min',
      summary: 'Quantitative portfolio downside metrics and stress testing.',
      content:
        'VaR estimates the maximum expected monetary loss over a specific timeframe at a chosen statistical confidence level (e.g. 95% or 99%). Maximum Drawdown tracks peak-to-trough capital decline. Monitoring these metrics prevents leverage traps and liquidity crunches.',
    },
    {
      id: 18,
      category: 'Trading Psychology',
      title: 'Overcoming FOMO (Fear of Missing Out)',
      level: 'Beginner',
      readTime: '5 min',
      summary: 'Psychological triggers of chasing green candles and systematic cures.',
      content:
        'FOMO causes traders to enter extended moves late into resistance, right before smart money unloads liquidity. The antidote is maintaining a strict pre-market watchlist and accepting that missed opportunities are simply part of the business—the market will always generate new setups tomorrow.',
    },
    {
      id: 19,
      category: 'Trading Psychology',
      title: 'Discipline in Executing Stop Losses',
      level: 'Intermediate',
      readTime: '6 min',
      summary: 'The pain of loss aversion and why sliding stop losses ruins trading accounts.',
      content:
        'Loss aversion causes humans to feel the pain of a ₹1,000 loss twice as intensely as the pleasure of a ₹1,000 gain. This bias tempts traders to cancel or slide stops, hoping the market rebounds. Professional trading requires accepting that small stops are simply operational expenses of being in business.',
    },
    {
      id: 20,
      category: 'Trading Psychology',
      title: 'The Discipline of the Trading Journal',
      level: 'Beginner',
      readTime: '4 min',
      summary: 'Logging setups, emotional states, and extracting behavioral analytics.',
      content:
        'Without a journal, you cannot differentiate between bad luck on a good setup versus bad execution on a terrible setup. Recording emotions, setup confluence, and execution errors provides the hard data required to evolve into a consistently profitable market operator.',
    },
  ];

  // 10 Interactive Quiz Questions
  const quizQuestions = [
    {
      id: 1,
      category: 'Technical Analysis',
      question: 'When the RSI indicator prints an overbought reading above 70, what does it classically imply?',
      options: [
        'Immediate mandatory buy order',
        'Strong upside momentum, but potential near-term exhaustion',
        'The company has doubled its quarterly earnings',
        'Trading volume has dropped to zero',
      ],
      correctAnswer: 1,
      explanation: 'An RSI above 70 reflects intense buying momentum, but warns that price is historically extended and may experience consolidation or mean-reversion.',
    },
    {
      id: 2,
      category: 'Risk Management',
      question: 'On an account with ₹4,00,000 capital, following the 1% risk rule, what is your maximum permissible loss on a trade?',
      options: ['₹40,000', '₹4,000', '₹10,000', '₹1,000'],
      correctAnswer: 1,
      explanation: '1% of ₹4,00,000 = (400,000 × 0.01) = ₹4,000 maximum loss.',
    },
    {
      id: 3,
      category: 'Technical Analysis',
      question: 'What pattern is identified by a small real body near the session high and a long lower shadow at least twice the length of the body?',
      options: ['Shooting Star', 'Hammer', 'Marubozu', 'Spinning Top'],
      correctAnswer: 1,
      explanation: 'A Hammer occurs at the trough of declines, demonstrating that sellers attempted to push prices down but aggressive buyers reclaimed control by the close.',
    },
    {
      id: 4,
      category: 'Basics',
      question: 'What is the standard trade settlement cycle in Indian equity cash markets (NSE/BSE)?',
      options: ['T+5', 'T+3', 'T+1', 'T+0 for all shares'],
      correctAnswer: 2,
      explanation: 'India transitioned to a global benchmark T+1 rolling settlement cycle in 2023, where trades finalize on the next business day.',
    },
    {
      id: 5,
      category: 'Technical Analysis',
      question: 'What does a bullish MACD crossover consist of?',
      options: [
        'MACD line crosses below the 0 line',
        'MACD line crosses above the Signal line',
        'RSI drops under 30',
        'Volume exceeds 10 million shares',
      ],
      correctAnswer: 1,
      explanation: 'A bullish MACD crossover occurs when the faster MACD line moves upward across the slower 9-period Signal line.',
    },
    {
      id: 6,
      category: 'Risk Management',
      question: 'If your entry is ₹1,000, your stop loss is ₹970, and your target is ₹1,090, what is your Risk-to-Reward ratio?',
      options: ['1:1', '1:2', '1:3', '1:4'],
      correctAnswer: 2,
      explanation: 'Risk = 1000 - 970 = ₹30. Reward = 1090 - 1000 = ₹90. R:R = 90 / 30 = 3 (1:3).',
    },
    {
      id: 7,
      category: 'Fundamental Analysis',
      question: 'Which financial ratio measures how effectively a company generates profits from shareholder equity?',
      options: ['P/E Ratio', 'Current Ratio', 'Return on Equity (ROE)', 'Debt-to-Equity'],
      correctAnswer: 2,
      explanation: 'Return on Equity (ROE) divides Net Income by Shareholders Equity to assess capital efficiency.',
    },
    {
      id: 8,
      category: 'Technical Analysis',
      question: 'What does a severe contraction in Bollinger Bands (a Squeeze) typically foreshadow?',
      options: [
        'The stock will remain flat forever',
        'An impending period of high volatility and breakout expansion',
        'An automatic dividend announcement',
        'Exchange circuit breaker halt',
      ],
      correctAnswer: 1,
      explanation: 'Volatility is cyclical; periods of extreme low volatility (squeeze) are almost always followed by explosive expansions.',
    },
    {
      id: 9,
      category: 'Trading Psychology',
      question: 'What psychological bias causes traders to hold losing trades while selling winning trades prematurely?',
      options: ['Disposition Effect & Loss Aversion', 'Confirmation Bias', 'Hindsight Bias', 'Recency Effect'],
      correctAnswer: 0,
      explanation: 'The Disposition Effect leads traders to lock in micro-profits out of fear while refusing to accept losses, letting losers grow into catastrophic drawdowns.',
    },
    {
      id: 10,
      category: 'Basics',
      question: 'What does the INDIA VIX index gauge?',
      options: [
        'Average daily volume on the BSE',
        'Annual inflation rate in India',
        'Expected 30-day market volatility implied by Nifty options',
        'Foreign institutional cash flows',
      ],
      correctAnswer: 2,
      explanation: 'INDIA VIX is computed using the order book of NIFTY options to reflect market expectations of volatility over the next 30 calendar days.',
    },
  ];

  // 30 Comprehensive Alphabetical Trading Glossary Terms
  const glossary = [
    { term: 'Alpha', def: 'A measure of the active return on an investment compared to a suitable market benchmark index.' },
    { term: 'Arbitrage', def: 'The simultaneous purchase and sale of an equivalent asset in different markets to exploit pricing differentials.' },
    { term: 'Ask Price', def: 'The lowest quoted price that a prospective seller is willing to accept for a given security.' },
    { term: 'Beta', def: 'A metric measuring the systematic volatility or sensitivity of a stock relative to the broader market index.' },
    { term: 'Bid Price', def: 'The highest price that a potential buyer is willing to pay for an asset in the order book.' },
    { term: 'Bollinger Bands', def: 'Technical envelopes plotted at standard deviation intervals above and below a central simple moving average.' },
    { term: 'Candlestick', def: 'A graphical chart representation depicting open, high, low, and close prices for a specified timeframe.' },
    { term: 'Circuit Breaker', def: 'An emergency regulatory mechanism used by stock exchanges to temporarily halt trading during extreme swings.' },
    { term: 'Day Trading', def: 'The practice of initiating and liquidating financial positions within the same calendar trading session.' },
    { term: 'Derivative', def: 'A financial contract whose underlying value is derived from an underlying asset, index, or interest rate.' },
    { term: 'Divergence', def: 'When the directional price trajectory of an asset contradicts the reading of a momentum oscillator like RSI.' },
    { term: 'Drawdown', def: 'The measure of a portfolio capital decline from a historical peak to a subsequent trough before recovery.' },
    { term: 'EMA', def: 'Exponential Moving Average: A trend indicator that gives greater mathematical weight to recent price data.' },
    { term: 'Futures Contract', def: 'A standardized legal agreement to buy or sell an asset at a predetermined price at a specified future date.' },
    { term: 'Gap Up / Gap Down', def: 'When a security opens at a price significantly higher or lower than its prior session close without intervening trades.' },
    { term: 'Hedge', def: 'An investment designed to reduce risk of adverse price movements in an asset or portfolio.' },
    { term: 'Limit Order', def: 'An order to buy or sell a security at a specified price or better, ensuring strict execution boundaries.' },
    { term: 'Liquidity', def: 'The degree to which an asset can be rapidly bought or sold in the market without causing sharp price dislocation.' },
    { term: 'Long Position', def: 'Buying a security with the anticipation that its valuation will appreciate over time.' },
    { term: 'MACD', def: 'Moving Average Convergence Divergence: A trend-following momentum oscillator reflecting relationship between two EMAs.' },
    { term: 'Margin', def: 'Collateral that an investor must deposit with their broker to cover credit risk generated by open positions.' },
    { term: 'Market Capitalization', def: 'The total market value of a company’s outstanding shares, calculated as share price multiplied by total shares.' },
    { term: 'Order Book', def: 'A real-time electronic list of buy and sell orders for a specific security, organized by discrete price levels.' },
    { term: 'Price Action', def: 'The movement of a security’s price plotted over time, analyzed without excessive reliance on lagging indicators.' },
    { term: 'RSI', def: 'Relative Strength Index: A momentum oscillator evaluating the magnitude of recent gains against recent losses.' },
    { term: 'Short Selling', def: 'Selling borrowed shares in anticipation that price will decline, allowing repurchase at a lower price.' },
    { term: 'Slippage', def: 'The difference between the expected execution price of an order and the actual price at which it executes.' },
    { term: 'Stop Loss', def: 'An advance order placed with a broker to buy or sell once the stock reaches a specific invalidation price.' },
    { term: 'VWAP', def: 'Volume Weighted Average Price: The average transaction price weighted by cumulative intraday volume.' },
    { term: 'Yield', def: 'The income return on an investment, such as the interest or dividends received from holding a security.' },
  ];

  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleSelectOption = (idx) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === null) {
      toast.error('Please pick an answer option first');
      return;
    }
    setIsAnswerSubmitted(true);
    if (selectedOption === quizQuestions[currentQuizIndex].correctAnswer) {
      setScore((s) => s + 1);
      toast.success('Correct answer! +1 point');
    } else {
      toast.error('Incorrect! Review the explanation.');
    }
  };

  const handleNextQuestion = () => {
    if (currentQuizIndex + 1 < quizQuestions.length) {
      setCurrentQuizIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      setQuizFinished(true);
    }
  };

  const handleResetQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  const categories = ['All', 'Basics', 'Technical Analysis', 'Fundamental Analysis', 'Risk Management', 'Trading Psychology'];

  const filteredArticles = articles.filter((a) => {
    if (selectedCategory === 'All') return true;
    return a.category === selectedCategory;
  });

  const filteredGlossary = glossary.filter((item) =>
    item.term.toLowerCase().includes(glossarySearch.toLowerCase()) ||
    item.def.toLowerCase().includes(glossarySearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-accent" />
            <span>ATMS Quantitative Academy</span>
          </h1>
          <p className="text-xs text-surface-400">
            Institutional curriculum, interactive multiple-choice testing, and 30-term financial glossary
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-surface-950/80 rounded-xl border border-surface-800">
          <button
            onClick={() => setActiveTab('articles')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'articles'
                ? 'bg-accent text-surface-950 shadow-md shadow-accent/20'
                : 'text-surface-400 hover:text-white'
            }`}
          >
            Curriculum ({articles.length})
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'quiz'
                ? 'bg-accent text-surface-950 shadow-md shadow-accent/20'
                : 'text-surface-400 hover:text-white'
            }`}
          >
            Interactive Quiz (10)
          </button>
          <button
            onClick={() => setActiveTab('glossary')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'glossary'
                ? 'bg-accent text-surface-950 shadow-md shadow-accent/20'
                : 'text-surface-400 hover:text-white'
            }`}
          >
            Glossary (30)
          </button>
        </div>
      </div>

      {/* SECTION 1: EDUCATIONAL ARTICLES */}
      {activeTab === 'articles' && (
        <div className="space-y-4 animate-fade-in">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === c
                    ? 'bg-accent text-surface-950 shadow-sm shadow-accent/20'
                    : 'bg-surface-900 hover:bg-surface-800 text-surface-300 hover:text-white border border-surface-800'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Article Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredArticles.map((art) => (
              <div
                key={art.id}
                onClick={() => setSelectedArticle(art)}
                className="glass-card hover:border-surface-600 cursor-pointer transition-all hover:-translate-y-1 flex flex-col justify-between space-y-3 group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[10px] text-slate-500 font-mono">{art.category}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        art.level === 'Beginner'
                          ? 'bg-accent/15 text-accent'
                          : art.level === 'Intermediate'
                          ? 'bg-primary-500/15 text-primary-400'
                          : 'bg-purple-500/15 text-purple-400'
                      }`}
                    >
                      {art.level}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-white group-hover:text-accent transition-colors">
                    {art.title}
                  </h3>

                  <p className="text-xs text-surface-300 line-clamp-3 leading-relaxed">
                    {art.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-surface-800 flex items-center justify-between text-[11px] text-surface-400">
                  <span>{art.readTime} read</span>
                  <span className="text-accent flex items-center gap-0.5 font-semibold">
                    Read Module <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: INTERACTIVE QUIZ */}
      {activeTab === 'quiz' && (
        <div className="glass-card max-w-2xl mx-auto p-6 space-y-6 animate-fade-in">
          {!quizFinished ? (
            <>
              {/* Quiz Header & Progress */}
              <div className="flex items-center justify-between border-b border-surface-800 pb-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-accent" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Question {currentQuizIndex + 1} of {quizQuestions.length}
                  </span>
                </div>
                <div className="text-xs font-semibold text-accent">
                  Current Score: {score} / {currentQuizIndex}
                </div>
              </div>

              {/* Question Text */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-500 font-mono">
                  {quizQuestions[currentQuizIndex].category}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
                  {quizQuestions[currentQuizIndex].question}
                </h3>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {quizQuestions[currentQuizIndex].options.map((opt, idx) => {
                  let optionStyle = 'bg-surface-900 border-surface-800 text-surface-200 hover:border-surface-600';

                  if (isAnswerSubmitted) {
                    if (idx === quizQuestions[currentQuizIndex].correctAnswer) {
                      optionStyle = 'bg-accent/20 border-accent text-accent font-bold';
                    } else if (idx === selectedOption) {
                      optionStyle = 'bg-danger/20 border-danger text-danger';
                    } else {
                      optionStyle = 'opacity-40 bg-surface-900 border-surface-800';
                    }
                  } else if (selectedOption === idx) {
                    optionStyle = 'bg-surface-800 border-accent text-white shadow-inner';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={isAnswerSubmitted}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between ${optionStyle}`}
                    >
                      <span>{opt}</span>
                      {isAnswerSubmitted && idx === quizQuestions[currentQuizIndex].correctAnswer && (
                        <CheckCircle2 className="w-4 h-4 text-accent" />
                      )}
                      {isAnswerSubmitted && idx === selectedOption && idx !== quizQuestions[currentQuizIndex].correctAnswer && (
                        <XCircle className="w-4 h-4 text-danger" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation Callout */}
              {isAnswerSubmitted && (
                <div className="p-3.5 rounded-xl bg-surface-950/80 border border-surface-700/60 text-xs text-surface-300 space-y-1 animate-slide-up">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    <span>Explanation:</span>
                  </div>
                  <p>{quizQuestions[currentQuizIndex].explanation}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex justify-end">
                {!isAnswerSubmitted ? (
                  <button onClick={handleConfirmAnswer} className="btn-primary py-2.5 px-6 text-xs font-semibold">
                    Submit Answer
                  </button>
                ) : (
                  <button onClick={handleNextQuestion} className="btn-primary py-2.5 px-6 text-xs font-semibold">
                    {currentQuizIndex + 1 === quizQuestions.length ? 'View Final Results' : 'Next Question'}
                  </button>
                )}
              </div>
            </>
          ) : (
            /* Quiz Completed Results Card */
            <div className="text-center py-8 space-y-4 animate-scale-in">
              <div className="w-16 h-16 rounded-2xl bg-accent/20 border border-accent/40 text-accent flex items-center justify-center mx-auto shadow-xl">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-white">Quiz Completed!</h3>
              <p className="text-sm text-surface-400">
                You scored <strong className="text-accent text-lg">{score}</strong> out of{' '}
                <strong className="text-white">{quizQuestions.length}</strong> (
                {((score / quizQuestions.length) * 100).toFixed(0)}%)
              </p>
              <div className="pt-2">
                <button
                  onClick={handleResetQuiz}
                  className="btn-primary py-2.5 px-6 text-xs font-semibold inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Academy Quiz</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: 30-TERM ALPHABETICAL GLOSSARY */}
      {activeTab === 'glossary' && (
        <div className="space-y-4 animate-fade-in">
          {/* Search Glossary */}
          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
            <input
              type="text"
              placeholder="Search 30 financial glossary terms (e.g. Beta, VWAP, Drawdown)..."
              value={glossarySearch}
              onChange={(e) => setGlossarySearch(e.target.value)}
              className="w-full bg-surface-900 border border-surface-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-surface-500 focus:outline-none focus:border-accent"
            />
          </div>

          {/* Glossary Terms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredGlossary.map((item) => (
              <div
                key={item.term}
                className="glass-card hover:border-surface-600 transition-colors p-4 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent" />
                  <h4 className="font-bold text-white text-sm">{item.term}</h4>
                </div>
                <p className="text-xs text-surface-300 leading-relaxed">{item.def}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Article Detail Reading Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-2xl rounded-2xl p-6 border border-surface-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-surface-800 pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5 text-xs">
                  <span className="text-[10px] text-slate-500 font-mono">{selectedArticle.category}</span>
                  <span className="text-surface-400">•</span>
                  <span className="text-accent font-semibold">{selectedArticle.level}</span>
                  <span className="text-surface-400">•</span>
                  <span className="text-surface-400">{selectedArticle.readTime} read</span>
                </div>
                <h2 className="text-xl font-bold text-white leading-tight">
                  {selectedArticle.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                className="p-1 text-surface-400 hover:text-white rounded"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-950/80 border border-surface-800 text-xs text-primary-300 font-medium leading-relaxed">
              <strong>Core Concept:</strong> {selectedArticle.summary}
            </div>

            <p className="text-sm text-surface-200 leading-relaxed whitespace-pre-line">
              {selectedArticle.content}
            </p>

            <div className="pt-3 border-t border-surface-800 flex justify-end">
              <button
                onClick={() => setSelectedArticle(null)}
                className="btn-primary py-2 px-5 text-xs font-semibold"
              >
                Finished Module
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningPage;
