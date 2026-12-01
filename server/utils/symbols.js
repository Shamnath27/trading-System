/**
 * Master instruments definition for Indian stock market and cryptocurrencies
 */

const INDIA_SYMBOLS = {
  // --- 6 INDICES ---
  NIFTY_50: {
    symbol: 'NIFTY_50',
    name: 'NIFTY 50 Index',
    exchange: 'NSE',
    segment: 'INDEX',
    sector: 'Indices',
    alphaVantageSymbol: 'NIFTY50.NSE'
  },
  BANKNIFTY: {
    symbol: 'BANKNIFTY',
    name: 'NIFTY Bank Index',
    exchange: 'NSE',
    segment: 'INDEX',
    sector: 'Indices',
    alphaVantageSymbol: 'BANKNIFTY.NSE'
  },
  FINNIFTY: {
    symbol: 'FINNIFTY',
    name: 'NIFTY Financial Services Index',
    exchange: 'NSE',
    segment: 'INDEX',
    sector: 'Indices',
    alphaVantageSymbol: 'FINNIFTY.NSE'
  },
  MIDCPNIFTY: {
    symbol: 'MIDCPNIFTY',
    name: 'NIFTY Midcap Select Index',
    exchange: 'NSE',
    segment: 'INDEX',
    sector: 'Indices',
    alphaVantageSymbol: 'MIDCPNIFTY.NSE'
  },
  SENSEX: {
    symbol: 'SENSEX',
    name: 'BSE SENSEX Index',
    exchange: 'BSE',
    segment: 'INDEX',
    sector: 'Indices',
    alphaVantageSymbol: 'SENSEX.BSE'
  },
  INDIA_VIX: {
    symbol: 'INDIA_VIX',
    name: 'India Volatility Index',
    exchange: 'NSE',
    segment: 'INDEX',
    sector: 'Indices',
    alphaVantageSymbol: 'INDIAVIX.NSE'
  },

  // --- BANKING & FINANCIALS (6) ---
  HDFCBANK: {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Banking & Financials',
    alphaVantageSymbol: 'HDFCBANK.BSE'
  },
  ICICIBANK: {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Banking & Financials',
    alphaVantageSymbol: 'ICICIBANK.BSE'
  },
  SBIN: {
    symbol: 'SBIN',
    name: 'State Bank of India',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Banking & Financials',
    alphaVantageSymbol: 'SBIN.BSE'
  },
  KOTAKBANK: {
    symbol: 'KOTAKBANK',
    name: 'Kotak Mahindra Bank Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Banking & Financials',
    alphaVantageSymbol: 'KOTAKBANK.BSE'
  },
  AXISBANK: {
    symbol: 'AXISBANK',
    name: 'Axis Bank Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Banking & Financials',
    alphaVantageSymbol: 'AXISBANK.BSE'
  },
  BAJFINANCE: {
    symbol: 'BAJFINANCE',
    name: 'Bajaj Finance Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Banking & Financials',
    alphaVantageSymbol: 'BAJFINANCE.BSE'
  },

  // --- IT (5) ---
  TCS: {
    symbol: 'TCS',
    name: 'Tata Consultancy Services Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Information Technology',
    alphaVantageSymbol: 'TCS.BSE'
  },
  INFY: {
    symbol: 'INFY',
    name: 'Infosys Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Information Technology',
    alphaVantageSymbol: 'INFY.BSE'
  },
  WIPRO: {
    symbol: 'WIPRO',
    name: 'Wipro Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Information Technology',
    alphaVantageSymbol: 'WIPRO.BSE'
  },
  HCLTECH: {
    symbol: 'HCLTECH',
    name: 'HCL Technologies Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Information Technology',
    alphaVantageSymbol: 'HCLTECH.BSE'
  },
  TECHM: {
    symbol: 'TECHM',
    name: 'Tech Mahindra Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Information Technology',
    alphaVantageSymbol: 'TECHM.BSE'
  },

  // --- ENERGY (5) ---
  RELIANCE: {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Energy & Petrochemicals',
    alphaVantageSymbol: 'RELIANCE.BSE'
  },
  ONGC: {
    symbol: 'ONGC',
    name: 'Oil and Natural Gas Corp. Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Energy & Petrochemicals',
    alphaVantageSymbol: 'ONGC.BSE'
  },
  NTPC: {
    symbol: 'NTPC',
    name: 'NTPC Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Energy & Power',
    alphaVantageSymbol: 'NTPC.BSE'
  },
  POWERGRID: {
    symbol: 'POWERGRID',
    name: 'Power Grid Corp. of India Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Energy & Power',
    alphaVantageSymbol: 'POWERGRID.BSE'
  },
  TATAPOWER: {
    symbol: 'TATAPOWER',
    name: 'Tata Power Co. Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Energy & Power',
    alphaVantageSymbol: 'TATAPOWER.BSE'
  },

  // --- AUTO (4) ---
  TATAMOTORS: {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Automobile',
    alphaVantageSymbol: 'TATAMOTORS.BSE'
  },
  MARUTI: {
    symbol: 'MARUTI',
    name: 'Maruti Suzuki India Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Automobile',
    alphaVantageSymbol: 'MARUTI.BSE'
  },
  'M&M': {
    symbol: 'M&M',
    name: 'Mahindra & Mahindra Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Automobile',
    alphaVantageSymbol: 'M&M.BSE'
  },
  'BAJAJ-AUTO': {
    symbol: 'BAJAJ-AUTO',
    name: 'Bajaj Auto Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Automobile',
    alphaVantageSymbol: 'BAJAJ-AUTO.BSE'
  },

  // --- METALS (4) ---
  TATASTEEL: {
    symbol: 'TATASTEEL',
    name: 'Tata Steel Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Metals & Mining',
    alphaVantageSymbol: 'TATASTEEL.BSE'
  },
  HINDALCO: {
    symbol: 'HINDALCO',
    name: 'Hindalco Industries Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Metals & Mining',
    alphaVantageSymbol: 'HINDALCO.BSE'
  },
  JSWSTEEL: {
    symbol: 'JSWSTEEL',
    name: 'JSW Steel Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Metals & Mining',
    alphaVantageSymbol: 'JSWSTEEL.BSE'
  },
  COALINDIA: {
    symbol: 'COALINDIA',
    name: 'Coal India Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Metals & Mining',
    alphaVantageSymbol: 'COALINDIA.BSE'
  },

  // --- INFRA / TELECOM (4) ---
  LT: {
    symbol: 'LT',
    name: 'Larsen & Toubro Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Infrastructure & Engineering',
    alphaVantageSymbol: 'LT.BSE'
  },
  BHARTIARTL: {
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Telecommunications',
    alphaVantageSymbol: 'BHARTIARTL.BSE'
  },
  ADANIPORTS: {
    symbol: 'ADANIPORTS',
    name: 'Adani Ports and SEZ Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Infrastructure & Logistics',
    alphaVantageSymbol: 'ADANIPORTS.BSE'
  },
  ADANIENT: {
    symbol: 'ADANIENT',
    name: 'Adani Enterprises Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Conglomerate & Infrastructure',
    alphaVantageSymbol: 'ADANIENT.BSE'
  },

  // --- FMCG (4) ---
  ITC: {
    symbol: 'ITC',
    name: 'ITC Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Fast Moving Consumer Goods',
    alphaVantageSymbol: 'ITC.BSE'
  },
  HINDUNILVR: {
    symbol: 'HINDUNILVR',
    name: 'Hindustan Unilever Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Fast Moving Consumer Goods',
    alphaVantageSymbol: 'HINDUNILVR.BSE'
  },
  TITAN: {
    symbol: 'TITAN',
    name: 'Titan Company Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Consumer Discretionary',
    alphaVantageSymbol: 'TITAN.BSE'
  },
  ASIANPAINT: {
    symbol: 'ASIANPAINT',
    name: 'Asian Paints Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Consumer Goods',
    alphaVantageSymbol: 'ASIANPAINT.BSE'
  },

  // --- PHARMA (2) ---
  SUNPHARMA: {
    symbol: 'SUNPHARMA',
    name: 'Sun Pharmaceutical Industries Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Pharmaceuticals & Healthcare',
    alphaVantageSymbol: 'SUNPHARMA.BSE'
  },
  CIPLA: {
    symbol: 'CIPLA',
    name: 'Cipla Ltd.',
    exchange: 'NSE',
    segment: 'EQUITY',
    sector: 'Pharmaceuticals & Healthcare',
    alphaVantageSymbol: 'CIPLA.BSE'
  }
};

/**
 * Top 10 Cryptocurrencies
 */
const CRYPTO_SYMBOLS = [
  { symbol: 'BTC', name: 'Bitcoin', coinGeckoId: 'bitcoin', baseUsd: 65000 },
  { symbol: 'ETH', name: 'Ethereum', coinGeckoId: 'ethereum', baseUsd: 3400 },
  { symbol: 'BNB', name: 'BNB', coinGeckoId: 'binancecoin', baseUsd: 580 },
  { symbol: 'SOL', name: 'Solana', coinGeckoId: 'solana', baseUsd: 155 },
  { symbol: 'XRP', name: 'XRP', coinGeckoId: 'ripple', baseUsd: 0.58 },
  { symbol: 'ADA', name: 'Cardano', coinGeckoId: 'cardano', baseUsd: 0.42 },
  { symbol: 'DOGE', name: 'Dogecoin', coinGeckoId: 'dogecoin', baseUsd: 0.12 },
  { symbol: 'TRX', name: 'TRON', coinGeckoId: 'tron', baseUsd: 0.16 },
  { symbol: 'AVAX', name: 'Avalanche', coinGeckoId: 'avalanche-2', baseUsd: 28 },
  { symbol: 'LINK', name: 'Chainlink', coinGeckoId: 'chainlink', baseUsd: 12.5 }
];

// Compatibility definitions
const NSE_SYMBOLS = {};
Object.entries(INDIA_SYMBOLS).forEach(([sym, obj]) => {
  if (obj.segment === 'EQUITY') {
    NSE_SYMBOLS[sym] = obj.name;
  }
});

const INDICES = [
  'NIFTY50',
  'BANKNIFTY',
  'FINNIFTY',
  'MIDCPNIFTY',
  'SENSEX',
  'INDIAVIX'
];

const CRYPTO_IDS = CRYPTO_SYMBOLS.map((c) => c.coinGeckoId);

const BASE_PRICES = {
  HDFCBANK: 1650.0,
  ICICIBANK: 1240.0,
  SBIN: 810.0,
  KOTAKBANK: 1780.0,
  AXISBANK: 1160.0,
  BAJFINANCE: 7100.0,
  TCS: 4200.0,
  INFY: 1900.0,
  WIPRO: 540.0,
  HCLTECH: 1820.0,
  TECHM: 1640.0,
  RELIANCE: 2900.0,
  ONGC: 290.0,
  NTPC: 410.0,
  POWERGRID: 330.0,
  TATAPOWER: 435.0,
  TATAMOTORS: 940.0,
  MARUTI: 12300.0,
  'M&M': 2850.0,
  'BAJAJ-AUTO': 9800.0,
  TATASTEEL: 155.0,
  HINDALCO: 690.0,
  JSWSTEEL: 980.0,
  COALINDIA: 490.0,
  LT: 3550.0,
  BHARTIARTL: 1620.0,
  ADANIPORTS: 1380.0,
  ADANIENT: 2950.0,
  ITC: 495.0,
  HINDUNILVR: 2680.0,
  TITAN: 3450.0,
  ASIANPAINT: 3100.0,
  SUNPHARMA: 1880.0,
  CIPLA: 1580.0
};

const INDEX_BASE_VALUES = {
  NIFTY50: 25150.0,
  NIFTY_50: 25150.0,
  BANKNIFTY: 52400.0,
  FINNIFTY: 23800.0,
  MIDCPNIFTY: 13100.0,
  SENSEX: 82400.0,
  INDIAVIX: 13.5,
  INDIA_VIX: 13.5
};

module.exports = {
  INDIA_SYMBOLS,
  CRYPTO_SYMBOLS,
  NSE_SYMBOLS,
  INDICES,
  CRYPTO_IDS,
  BASE_PRICES,
  INDEX_BASE_VALUES
};
