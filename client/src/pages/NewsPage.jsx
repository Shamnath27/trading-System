import React, { useState } from 'react';
import {
  Newspaper,
  Search,
  ExternalLink,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  X,
  Tag,
  Clock,
  Filter,
} from 'lucide-react';

export const NewsPage = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);

  const categories = ['All', 'Markets', 'Economy', 'Companies', 'Crypto'];

  const newsArticles = [
    {
      id: 1,
      headline: 'RBI Maintains Repo Rate at 6.50%; Signals Resilient Growth in Core Domestic Sectors',
      source: 'Economic Times',
      timeAgo: '24m ago',
      category: 'Economy',
      sentiment: 'Positive',
      sentimentScore: 0.84,
      symbols: ['BANKNIFTY', 'HDFCBANK', 'SBIN'],
      description:
        'The Reserve Bank of India’s Monetary Policy Committee voted unanimously to keep the policy repo rate unchanged at 6.50% while maintaining the focus on withdrawal of accommodation. Governor highlighted robust domestic demand, expanding manufacturing PMI prints, and manageable current account deficit trajectory.',
      url: 'https://economictimes.indiatimes.com',
    },
    {
      id: 2,
      headline: 'Reliance Industries Clean Energy & Retail Segments Drive Record Quarterly EBITDA Margins',
      source: 'Moneycontrol',
      timeAgo: '1h ago',
      category: 'Companies',
      sentiment: 'Positive',
      sentimentScore: 0.79,
      symbols: ['RELIANCE'],
      description:
        'Reliance Industries reported consolidated quarterly revenues expanding 8.4% YoY, buoyed by telecom subscriber additions at Jio and steady consumer footfall in retail outlets. Refining margins remained resilient despite global crude price oscillations.',
      url: 'https://moneycontrol.com',
    },
    {
      id: 3,
      headline: 'IT Sector Bellwethers Face Margin Compression as Global Enterprise Tech Spending Moderates',
      source: 'Livemint',
      timeAgo: '2h ago',
      category: 'Companies',
      sentiment: 'Negative',
      sentimentScore: -0.62,
      symbols: ['WIPRO', 'INFY', 'TCS'],
      description:
        'Tier-1 Indian IT service firms are experiencing prolonged client decision cycles across North American banking and telecom verticals. Analysts suggest margin headwinds could persist for the next two quarters.',
      url: 'https://livemint.com',
    },
    {
      id: 4,
      headline: 'Bitcoin Breaches $67,500 Resistance as Institutional Spot ETF Inflows Reach $450 Million Weekly',
      source: 'CoinDesk',
      timeAgo: '3h ago',
      category: 'Crypto',
      sentiment: 'Positive',
      sentimentScore: 0.91,
      symbols: ['BTCUSDT', 'ETHUSDT'],
      description:
        'Spot Bitcoin Exchange Traded Funds recorded their highest weekly net inflow in four months, driven by registered investment advisors and hedge fund basis trades. On-chain liquidity metrics indicate decreasing exchange reserves.',
      url: 'https://coindesk.com',
    },
    {
      id: 5,
      headline: 'Automakers Accelerate Festive Dispatches; Passenger Vehicle Waitlists Stretch to 8 Weeks',
      source: 'Business Standard',
      timeAgo: '4h ago',
      category: 'Markets',
      sentiment: 'Positive',
      sentimentScore: 0.72,
      symbols: ['TATAMOTORS', 'MARUTI', 'M&M'],
      description:
        'Indian automotive manufacturers experienced strong bookings ahead of the festive season. SUV demand continued to dominate sales volumes, offsetting slower tractor and two-wheeler agricultural dispatches.',
      url: 'https://business-standard.com',
    },
    {
      id: 6,
      headline: 'Brent Crude Stabilizes Around $78/bbl Following Diplomatic De-escalation In Middle East Corridor',
      source: 'Reuters',
      timeAgo: '5h ago',
      category: 'Economy',
      sentiment: 'Neutral',
      sentimentScore: 0.12,
      symbols: ['ONGC', 'RELIANCE'],
      description:
        'Oil benchmarks held steady as market participants weighed ongoing supply discipline from OPEC+ against anticipated demand slowdowns from Asian refiners.',
      url: 'https://reuters.com',
    },
  ];

  const filteredNews = newsArticles.filter((article) => {
    const matchSearch =
      article.headline.toLowerCase().includes(search.toLowerCase()) ||
      article.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'All' || article.category === selectedCategory;
    const matchSymbol = !selectedSymbol || article.symbols.includes(selectedSymbol);
    return matchSearch && matchCategory && matchSymbol;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Newspaper className="w-6 h-6 text-accent" />
            <span>Market News & AI Sentiment Analysis</span>
          </h1>
          <p className="text-xs text-surface-400">
            Real-time financial newswire scored with natural language sentiment models
          </p>
        </div>

        {selectedSymbol && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-800 border border-surface-700 text-xs">
            <span className="text-surface-400">Filtering by:</span>
            <span className="font-bold text-accent">{selectedSymbol}</span>
            <button
              onClick={() => setSelectedSymbol(null)}
              className="p-0.5 hover:text-white text-surface-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search news by company, sector, economic keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-900 border border-surface-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-surface-500 focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-accent text-surface-950 shadow-md shadow-accent/20'
                  : 'bg-surface-900 hover:bg-surface-800 text-surface-300 hover:text-white border border-surface-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* News Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredNews.map((article) => {
          const isPositive = article.sentiment === 'Positive';
          const isNegative = article.sentiment === 'Negative';
          return (
            <div
              key={article.id}
              onClick={() => setSelectedArticle(article)}
              className="glass-card hover:border-surface-600 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-surface-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {article.timeAgo}
                  </span>

                  {/* AI Sentiment Badge */}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                      isPositive
                        ? 'bg-accent/15 text-accent border border-accent/30'
                        : isNegative
                        ? 'bg-danger/15 text-danger border border-danger/30'
                        : 'bg-surface-800 text-surface-300 border border-surface-700'
                    }`}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{article.sentiment}</span>
                  </span>
                </div>

                <h3 className="font-bold text-sm text-white group-hover:text-accent transition-colors line-clamp-2">
                  {article.headline}
                </h3>

                <p className="text-xs text-surface-300 line-clamp-3 leading-relaxed">
                  {article.description}
                </p>
              </div>

              {/* Card Footer: Source & Ticker Tags */}
              <div className="pt-2 border-t border-surface-800/80 flex items-center justify-between text-xs">
                <span className="text-surface-400 font-medium text-[11px]">{typeof article.source === 'object' ? (article.source?.name || 'News') : article.source}</span>

                <div className="flex items-center gap-1">
                  {article.symbols.map((sym) => (
                    <button
                      key={sym}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSymbol(sym);
                      }}
                      className="px-1.5 py-0.5 rounded bg-surface-800 hover:bg-surface-700 text-primary-400 text-[10px] font-bold transition-colors"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-2xl rounded-2xl p-6 border border-surface-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-surface-800 pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5 text-xs">
                  <span className="text-surface-400">{typeof selectedArticle.source === 'object' ? (selectedArticle.source?.name || 'News') : selectedArticle.source}</span>
                  <span className="text-surface-600">•</span>
                  <span className="text-surface-400">{selectedArticle.timeAgo}</span>
                  <span className="text-surface-600">•</span>
                  <span className="text-[10px] text-slate-400 font-mono">{selectedArticle.category}</span>
                </div>
                <h2 className="text-lg font-bold text-white leading-tight">
                  {selectedArticle.headline}
                </h2>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                className="p-1 text-surface-400 hover:text-white rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Sentiment Analysis Breakdown */}
            <div className="p-3 rounded-xl bg-surface-950/80 border border-surface-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                <span className="font-semibold text-white">AI Quantitative Sentiment:</span>
              </div>
              <span
                className={`font-bold px-2 py-0.5 rounded ${
                  selectedArticle.sentiment === 'Positive'
                    ? 'text-accent bg-accent/20'
                    : selectedArticle.sentiment === 'Negative'
                    ? 'text-danger bg-danger/20'
                    : 'text-surface-300 bg-surface-800'
                }`}
              >
                {selectedArticle.sentiment} (Confidence: {(selectedArticle.sentimentScore * 100).toFixed(0)}%)
              </span>
            </div>

            {/* Description */}
            <p className="text-sm text-surface-200 leading-relaxed">
              {selectedArticle.description}
            </p>

            {/* Related Symbols */}
            <div className="flex items-center gap-2 pt-2 border-t border-surface-800 text-xs">
              <span className="text-surface-400 font-semibold">Related Instruments:</span>
              {selectedArticle.symbols.map((sym) => (
                <span key={sym} className="text-xs font-mono font-bold text-emerald-400">
                  {sym}
                </span>
              ))}
            </div>

            {/* Outbound Link */}
            <div className="pt-2 flex justify-end gap-3">
              <button
                onClick={() => setSelectedArticle(null)}
                className="btn-ghost py-2 px-4 text-xs"
              >
                Close
              </button>
              <a
                href={selectedArticle.url}
                target="_blank"
                rel="noreferrer"
                className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5"
              >
                <span>Read Full Article on {typeof selectedArticle.source === 'object' ? (selectedArticle.source?.name || 'Source') : selectedArticle.source}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsPage;
