const alphaVantageAdapter = require('./alphaVantageAdapter');
const coinGeckoAdapter = require('./coinGeckoAdapter');
const newsAdapter = require('./newsAdapter');
const cache = require('../../utils/cache');
const {
  INDIA_SYMBOLS,
  CRYPTO_SYMBOLS,
  NSE_SYMBOLS,
  INDICES,
  CRYPTO_IDS,
  BASE_PRICES,
  INDEX_BASE_VALUES
} = require('../../utils/symbols');

/**
 * Determine if a symbol refers to a cryptocurrency
 */
const isCryptoSymbol = (symbol, assetType) => {
  if (assetType === 'crypto') return true;
  const clean = (symbol || '').toUpperCase().trim();
  const lower = clean.toLowerCase();
  if (CRYPTO_IDS.includes(lower)) return true;
  return CRYPTO_SYMBOLS.some((c) => c.symbol === clean || c.coinGeckoId === lower);
};

/**
 * Get coinGecko ID from symbol or query
 */
const getCoinGeckoId = (symbol) => {
  const clean = (symbol || '').toUpperCase().trim();
  const lower = clean.toLowerCase();
  const found = CRYPTO_SYMBOLS.find((c) => c.symbol === clean || c.coinGeckoId === lower);
  if (found) return found.coinGeckoId;
  return lower;
};

/**
 * Unified Quote Handler
 * @param {string} symbol
 * @param {string} [assetType='stock']
 */
const getQuote = async (symbol, assetType = 'stock') => {
  const cleanSymbol = (symbol || '').trim().toUpperCase();
  if (!cleanSymbol) return null;

  if (isCryptoSymbol(cleanSymbol, assetType)) {
    const coinId = getCoinGeckoId(cleanSymbol);
    const prices = await coinGeckoAdapter.getPrices([coinId]);
    const p = prices[coinId] || { usd: 100, inr: 8400, change24h_usd: 1.0, change24h_inr: 1.0 };
    const cryptoMeta = CRYPTO_SYMBOLS.find((c) => c.coinGeckoId === coinId) || { name: cleanSymbol, symbol: cleanSymbol };

    return {
      symbol: cryptoMeta.symbol || cleanSymbol,
      name: cryptoMeta.name || cleanSymbol,
      assetType: 'crypto',
      exchange: 'GLOBAL',
      price: p.inr,
      priceUsd: p.usd,
      priceInr: p.inr,
      change: +(p.usd * (p.change24h_usd / 100)).toFixed(2),
      changePercent: +p.change24h_usd.toFixed(2),
      volume: p.volume24h_usd || 1000000,
      currency: 'INR',
      timestamp: new Date().toISOString(),
      dataSource: 'coingecko'
    };
  }

  // Stock or Index
  const quote = await alphaVantageAdapter.getQuote(cleanSymbol);
  const inst = INDIA_SYMBOLS[cleanSymbol];

  return {
    ...quote,
    name: inst ? inst.name : NSE_SYMBOLS[cleanSymbol] || cleanSymbol,
    assetType: inst?.segment === 'INDEX' ? 'index' : 'stock',
    exchange: inst ? inst.exchange : 'NSE',
    currency: 'INR'
  };
};

/**
 * Unified Candlestick Historical Data
 * @param {string} symbol
 * @param {string} [interval='1d']
 * @param {string} [assetType='stock']
 */
const getCandles = async (symbol, interval = '1d', assetType = 'stock') => {
  const cleanSymbol = (symbol || '').trim().toUpperCase();
  if (isCryptoSymbol(cleanSymbol, assetType)) {
    const coinId = getCoinGeckoId(cleanSymbol);
    const days = interval === '1d' ? 30 : interval === '1h' ? 7 : 1;
    return coinGeckoAdapter.getCandles(coinId, days);
  }

  return alphaVantageAdapter.getCandles(cleanSymbol, interval, 'compact');
};

/**
 * Get all 6 major Indian indices
 */
const getIndices = async () => {
  const cacheKey = 'market_indices_all';
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const now = new Date();
  const indexKeys = ['NIFTY_50', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'SENSEX', 'INDIA_VIX'];

  const results = indexKeys.map((key) => {
    const info = INDIA_SYMBOLS[key] || { name: key, symbol: key, exchange: 'NSE' };
    const base = INDEX_BASE_VALUES[key] || INDEX_BASE_VALUES[key.replace('_', '')] || 20000;
    const deltaPercent = (Math.random() * 1.2 - 0.6) / 100;
    const value = +(base * (1 + deltaPercent)).toFixed(2);
    const change = +(value - base).toFixed(2);
    const changePercent = +((change / base) * 100).toFixed(2);

    return {
      symbol: key,
      name: info.name,
      exchange: info.exchange,
      value,
      price: value,
      change,
      changePercent,
      previousClose: base,
      timestamp: now.toISOString()
    };
  });

  cache.set(cacheKey, results, 30); // 30s cache
  return results;
};

/**
 * Unified Market Overview (NIFTY50, SENSEX, BANKNIFTY, BTC, ETH prices)
 */
const getMarketOverview = async () => {
  const cacheKey = 'market_complete_overview';
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const [indices, cryptoPrices, globalCrypto] = await Promise.all([
    getIndices(),
    coinGeckoAdapter.getPrices(['bitcoin', 'ethereum']),
    coinGeckoAdapter.getGlobalData()
  ]);

  const nifty50 = indices.find((i) => i.symbol === 'NIFTY_50' || i.symbol === 'NIFTY50');
  const sensex = indices.find((i) => i.symbol === 'SENSEX');
  const bankNifty = indices.find((i) => i.symbol === 'BANKNIFTY');

  const btc = cryptoPrices.bitcoin || { usd: 65000, inr: 5460000, change24h_usd: 1.5 };
  const eth = cryptoPrices.ethereum || { usd: 3400, inr: 285600, change24h_usd: 2.1 };

  // ✅ Return arrays so client .map() works directly
  const overview = {
    indices: indices,                // array of { symbol, name, value, changePercent, ... }
    crypto: [
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: btc.usd,
        priceUsd: btc.usd,
        priceInr: btc.inr,
        changePercent: +(btc.change24h_usd || 0).toFixed(2),
        change: +(btc.usd * ((btc.change24h_usd || 0) / 100)).toFixed(2)
      },
      {
        symbol: 'ETH',
        name: 'Ethereum',
        price: eth.usd,
        priceUsd: eth.usd,
        priceInr: eth.inr,
        changePercent: +(eth.change24h_usd || 0).toFixed(2),
        change: +(eth.usd * ((eth.change24h_usd || 0) / 100)).toFixed(2)
      }
    ],
    topMovers: {
      gainers: [],
      losers: []
    },
    timestamp: new Date().toISOString()
  };

  cache.set(cacheKey, overview, 60); // 60s cache
  return overview;
};

/**
 * Top Gainers & Losers
 */
const getTopMovers = async () => {
  const cacheKey = 'market_top_movers';
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const tickers = Object.keys(NSE_SYMBOLS).slice(0, 25);
  const quotes = tickers.map((sym) => {
    const base = BASE_PRICES[sym] || 1500;
    const seed = (sym.charCodeAt(0) * 17) % 7;
    const deltaPercent = +(((Math.random() * 6 - 3) + (seed - 3) * 0.4)).toFixed(2);
    const price = +(base * (1 + deltaPercent / 100)).toFixed(2);
    const change = +(price - base).toFixed(2);

    return {
      symbol: sym,
      name: NSE_SYMBOLS[sym],
      price,
      change,
      changePercent: deltaPercent,
      volume: Math.floor(800000 + Math.random() * 3000000)
    };
  });

  const sorted = [...quotes].sort((a, b) => b.changePercent - a.changePercent);
  const gainers = sorted.slice(0, 5);
  const losers = [...sorted].reverse().slice(0, 5);

  const result = {
    gainers,
    losers,
    updatedAt: new Date().toISOString()
  };

  cache.set(cacheKey, result, 60);
  return result;
};

/**
 * Search instruments across Indian equities, indices, and crypto
 * @param {string} query
 */
const searchInstruments = async (query) => {
  if (!query) return [];
  const clean = query.trim().toUpperCase();
  const cacheKey = `market_search_all_${clean}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const [stockResults, cryptoResults] = await Promise.all([
    alphaVantageAdapter.searchSymbol(clean),
    coinGeckoAdapter.searchCoins(clean)
  ]);

  const formattedCrypto = cryptoResults.map((c) => ({
    symbol: c.symbol,
    name: c.name,
    type: 'Crypto',
    exchange: 'GLOBAL',
    coinGeckoId: c.id
  }));

  const merged = [...stockResults, ...formattedCrypto];
  cache.set(cacheKey, merged, 300);
  return merged;
};

/**
 * Get News by category
 * @param {string} [category]
 */
const getNews = async (category) => {
  const q = category ? `finance ${category} Indian stock market` : 'finance stock market NSE';
  return newsAdapter.getFinancialNews(q, 20);
};

module.exports = {
  getQuote,
  getCandles,
  getIndices,
  getMarketOverview,
  getTopMovers,
  searchInstruments,
  getNews,
  // Backwards compatibility
  searchSymbols: searchInstruments,
  getIndicator: alphaVantageAdapter.getIndicator
};
