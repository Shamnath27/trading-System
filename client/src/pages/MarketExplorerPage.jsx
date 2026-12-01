import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Coins,
  Compass,
  Layers,
  ChevronRight,
  Flame,
} from 'lucide-react';
import StockRow from '../components/market/StockRow';
import { useMarketStore } from '../store/useMarketStore';

const MARKET_STOCKS = [
  // Indices
  { symbol: 'NIFTY 50', name: 'NIFTY 50 Benchmark Index', sector: 'Indices', price: 24850.30, change: 145.20, changePercent: 0.59, volume: '240M', marketCap: '₹195T' },
  { symbol: 'BANKNIFTY', name: 'Nifty Bank Index', sector: 'Indices', price: 51240.65, change: 380.40, changePercent: 0.75, volume: '115M', marketCap: '₹52T' },
  { symbol: 'SENSEX', name: 'BSE SENSEX 30', sector: 'Indices', price: 81320.10, change: 420.50, changePercent: 0.52, volume: '180M', marketCap: '₹140T' },
  { symbol: 'NIFTY IT', name: 'Nifty IT Index', sector: 'Indices', price: 42350.80, change: 890.30, changePercent: 2.15, volume: '48M', marketCap: '₹38T' },

  // Banking
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking', price: 1680.15, change: 24.30, changePercent: 1.47, volume: '14.2M', marketCap: '₹12.8T' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Banking', price: 1245.80, change: 11.20, changePercent: 0.91, volume: '9.8M', marketCap: '₹8.7T' },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', price: 820.45, change: 6.80, changePercent: 0.84, volume: '16.5M', marketCap: '₹7.3T' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', sector: 'Banking', price: 1190.20, change: -5.40, changePercent: -0.45, volume: '6.4M', marketCap: '₹3.6T' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Banking', price: 1785.00, change: 8.50, changePercent: 0.48, volume: '3.1M', marketCap: '₹3.5T' },

  // IT
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT', price: 4180.00, change: 78.50, changePercent: 1.91, volume: '2.8M', marketCap: '₹15.1T' },
  { symbol: 'INFY', name: 'Infosys Limited', sector: 'IT', price: 1920.30, change: 25.10, changePercent: 1.32, volume: '7.2M', marketCap: '₹7.9T' },
  { symbol: 'HCLTECH', name: 'HCL Technologies', sector: 'IT', price: 1840.50, change: 32.00, changePercent: 1.77, volume: '3.4M', marketCap: '₹4.9T' },
  { symbol: 'WIPRO', name: 'Wipro Ltd', sector: 'IT', price: 540.20, change: -12.40, changePercent: -2.24, volume: '5.9M', marketCap: '₹2.8T' },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd', sector: 'IT', price: 1610.00, change: 19.80, changePercent: 1.25, volume: '2.1M', marketCap: '₹1.5T' },

  // Energy & Large Caps
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Energy', price: 2950.40, change: 65.20, changePercent: 2.26, volume: '8.4M', marketCap: '₹19.9T' },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', sector: 'Energy', price: 298.50, change: 3.20, changePercent: 1.08, volume: '12.1M', marketCap: '₹3.7T' },
  { symbol: 'NTPC', name: 'NTPC Limited', sector: 'Energy', price: 415.60, change: 4.80, changePercent: 1.17, volume: '9.2M', marketCap: '₹4.0T' },
  { symbol: 'POWERGRID', name: 'Power Grid Corp of India', sector: 'Energy', price: 340.25, change: 1.50, changePercent: 0.44, volume: '8.7M', marketCap: '₹3.1T' },

  // Auto
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', sector: 'Auto', price: 980.50, change: 11.80, changePercent: 1.22, volume: '11.4M', marketCap: '₹3.6T' },
  { symbol: 'M&M', name: 'Mahindra & Mahindra', sector: 'Auto', price: 3120.00, change: 58.00, changePercent: 1.89, volume: '3.9M', marketCap: '₹3.8T' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India', sector: 'Auto', price: 12450.00, change: 95.00, changePercent: 0.77, volume: '850K', marketCap: '₹3.9T' },

  // Metals
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', sector: 'Metals', price: 156.40, change: 1.10, changePercent: 0.71, volume: '28.4M', marketCap: '₹1.9T' },
  { symbol: 'JSWSTEEL', name: 'JSW Steel Ltd', sector: 'Metals', price: 995.00, change: 4.50, changePercent: 0.45, volume: '3.2M', marketCap: '₹2.4T' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries', sector: 'Metals', price: 720.80, change: -3.20, changePercent: -0.44, volume: '4.8M', marketCap: '₹1.6T' },

  // FMCG & Pharma
  { symbol: 'ITC', name: 'ITC Limited', sector: 'FMCG', price: 490.60, change: -4.20, changePercent: -0.85, volume: '11.8M', marketCap: '₹6.1T' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG', price: 2710.00, change: -12.50, changePercent: -0.46, volume: '1.9M', marketCap: '₹6.3T' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', sector: 'Pharma', price: 1720.10, change: -19.40, changePercent: -1.11, volume: '2.6M', marketCap: '₹4.1T' },
  { symbol: 'CIPLA', name: 'Cipla Limited', sector: 'Pharma', price: 1540.00, change: 6.20, changePercent: 0.40, volume: '1.7M', marketCap: '₹1.2T' },
];

const CRYPTO_TOP10 = [
  { symbol: 'BTCUSDT', name: 'Bitcoin', price: 67450.00, changePercent: 2.45, volume: '$28.4B', spark: [65000, 65800, 66200, 65900, 66800, 67450] },
  { symbol: 'ETHUSDT', name: 'Ethereum', price: 2620.50, changePercent: 1.82, volume: '$14.2B', spark: [2540, 2580, 2590, 2570, 2610, 2620] },
  { symbol: 'SOLUSDT', name: 'Solana', price: 154.20, changePercent: 4.15, volume: '$3.8B', spark: [142, 146, 148, 147, 151, 154] },
  { symbol: 'BNBUSDT', name: 'BNB', price: 590.10, changePercent: -0.65, volume: '$1.1B', spark: [598, 595, 592, 594, 591, 590] },
  { symbol: 'XRPUSDT', name: 'Ripple', price: 0.548, changePercent: 3.12, volume: '$1.5B', spark: [0.52, 0.53, 0.53, 0.54, 0.545, 0.548] },
  { symbol: 'ADAUSDT', name: 'Cardano', price: 0.355, changePercent: -1.20, volume: '$380M', spark: [0.365, 0.362, 0.36, 0.358, 0.356, 0.355] },
  { symbol: 'AVAXUSDT', name: 'Avalanche', price: 28.40, changePercent: 5.60, volume: '$620M', spark: [26.5, 27.1, 26.9, 27.5, 28.1, 28.4] },
  { symbol: 'DOGEUSDT', name: 'Dogecoin', price: 0.125, changePercent: 6.80, volume: '$1.8B', spark: [0.115, 0.118, 0.119, 0.121, 0.123, 0.125] },
  { symbol: 'LINKUSDT', name: 'Chainlink', price: 11.85, changePercent: 2.10, volume: '$290M', spark: [11.4, 11.5, 11.6, 11.55, 11.75, 11.85] },
  { symbol: 'NEARUSDT', name: 'NEAR Protocol', price: 4.88, changePercent: 3.90, volume: '$310M', spark: [4.6, 4.68, 4.72, 4.7, 4.81, 4.88] },
];

export const MarketExplorerPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [search, setSearch] = useState(initialSearch);
  const [activeTab, setActiveTab] = useState('All');
  const [sortBy, setSortBy] = useState('volume'); // 'volume' | 'price' | 'change'

  const categories = [
    'All',
    'Indices',
    'Large Caps',
    'Banking',
    'IT',
    'Energy',
    'Auto',
    'Metals',
    'FMCG',
    'Pharma',
  ];

  // Market Breadth calculation
  const advances = MARKET_STOCKS.filter((s) => s.changePercent >= 0).length;
  const declines = MARKET_STOCKS.filter((s) => s.changePercent < 0).length;

  const filteredStocks = useMemo(() => {
    return MARKET_STOCKS.filter((stock) => {
      const matchSearch =
        stock.symbol.toLowerCase().includes(search.toLowerCase()) ||
        stock.name.toLowerCase().includes(search.toLowerCase());

      if (!matchSearch) return false;
      if (activeTab === 'All') return true;
      if (activeTab === 'Large Caps') return stock.sector !== 'Indices';
      return stock.sector === activeTab;
    });
  }, [search, activeTab]);

  return (
    <div className="space-y-6">
      {/* Header & Market Breadth */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Compass className="w-6 h-6 text-accent" />
            <span>Market Instrument Explorer</span>
          </h1>
          <p className="text-xs sm:text-sm text-surface-400">
            Real-time equity quotes, broad market breadth, and cross-asset crypto liquidity
          </p>
        </div>

        {/* Market Breadth Pill */}
        <div className="glass px-4 py-2.5 rounded-xl border border-surface-700/60 flex items-center gap-4 text-xs">
          <span className="font-semibold text-surface-300">NSE Market Breadth:</span>
          <div className="flex items-center gap-1.5 text-accent font-bold">
            <TrendingUp className="w-4 h-4" />
            <span>{advances} Advancing</span>
          </div>
          <span className="text-surface-600">|</span>
          <div className="flex items-center gap-1.5 text-danger font-bold">
            <TrendingDown className="w-4 h-4" />
            <span>{declines} Declining</span>
          </div>
        </div>
      </div>

      {/* Full-width Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-surface-400" />
        <input
          type="text"
          placeholder="Search any ticker symbol or company name (e.g., RELIANCE, TCS, HDFC)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-surface-900/90 border border-surface-700/80 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all shadow-inner"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-surface-400 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab
                ? 'bg-accent text-surface-950 shadow-md shadow-accent/20'
                : 'bg-surface-900/80 hover:bg-surface-800 text-surface-300 hover:text-white border border-surface-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Equities Table */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between pb-3 border-b border-surface-800">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary-400" />
            <h3 className="font-bold text-white text-sm sm:text-base">
              Active Equities & Indices ({filteredStocks.length} Results)
            </h3>
          </div>
          <span className="text-[11px] text-surface-400">Click any row to open Deep Technical Analysis</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-800 text-surface-400 text-xs uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Instrument</th>
                <th className="py-3 px-4 hidden md:table-cell">Sector</th>
                <th className="py-3 px-4 text-right">Last Price</th>
                <th className="py-3 px-4 text-right">Session Change</th>
                <th className="py-3 px-4 text-right hidden sm:table-cell">Volume</th>
                <th className="py-3 px-4 text-right hidden lg:table-cell">Market Cap</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.length > 0 ? (
                filteredStocks.map((stock) => (
                  <StockRow key={stock.symbol} stock={stock} isIndex={stock.sector === 'Indices'} />
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-surface-400 text-sm">
                    No instruments match your search "{search}". Try searching another keyword.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Crypto Section (Top 10 Cards with Sparklines) */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-accent" />
            <h3 className="text-lg font-bold text-white">Global Digital Assets (Top 10 USDT Pairs)</h3>
          </div>
          <span className="text-xs text-surface-400">Binance / OKX Liquidity Feeds</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {CRYPTO_TOP10.map((c) => {
            const isPos = c.changePercent >= 0;
            return (
              <div
                key={c.symbol}
                onClick={() => navigate(`/analysis/${c.symbol}`)}
                className="glass-card hover:border-surface-600 cursor-pointer transition-all hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">{c.symbol}</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isPos ? 'text-accent' : 'text-danger'
                      }`}
                    >
                      {isPos ? '+' : ''}
                      {c.changePercent.toFixed(2)}%
                    </span>
                  </div>
                  <div className="text-[11px] text-surface-400 truncate">{c.name}</div>
                  <div className="text-base font-bold text-white mt-2">
                    ${c.price.toLocaleString('en-US', { minimumFractionDigits: c.price < 1 ? 4 : 2 })}
                  </div>
                </div>

                {/* Micro Sparkline */}
                <div className="mt-3 pt-2 border-t border-surface-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-surface-400">Vol: {c.volume}</span>
                  <div className="w-16 h-4">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 100 30" preserveAspectRatio="none">
                      {(() => {
                        const min = Math.min(...c.spark);
                        const max = Math.max(...c.spark);
                        const range = max - min || 1;
                        const points = c.spark
                          .map((val, idx) => {
                            const x = (idx / (c.spark.length - 1)) * 100;
                            const y = 30 - ((val - min) / range) * 26 - 2;
                            return `${x},${y}`;
                          })
                          .join(' ');
                        return (
                          <polyline
                            fill="none"
                            stroke={isPos ? '#00d4aa' : '#ff4d6a'}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={points}
                          />
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MarketExplorerPage;
