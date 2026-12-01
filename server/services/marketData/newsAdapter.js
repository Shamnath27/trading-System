const axios = require('axios');
const cache = require('../../utils/cache');
const logger = require('../../utils/logger');

const NEWS_API_URL = 'https://newsapi.org/v2';
const GNEWS_API_URL = 'https://gnews.io/api/v4';

const MOCK_NEWS = [
  {
    title: 'RBI Keeps Repo Rate Steady at 6.5%, Forecasts Robust 7.2% GDP Growth',
    description: 'The Reserve Bank of India MPC maintained the benchmark policy rate citing persistent food inflation while expressing confidence in broad-based domestic economic activity.',
    url: 'https://economictimes.indiatimes.com/markets/stocks/news/rbi-monetary-policy',
    urlToImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800',
    publishedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    source: { name: 'The Economic Times' },
    sentiment: null
  },
  {
    title: 'Nifty Touches Record Highs Led by Banking and Auto Stocks Rally',
    description: 'Domestic indices gained momentum with HDFC Bank, ICICI Bank, and Tata Motors leading the advance as institutional inflows remained strong.',
    url: 'https://www.moneycontrol.com/news/business/markets/nifty-record-highs',
    urlToImage: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800',
    publishedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    source: { name: 'Moneycontrol' },
    sentiment: null
  },
  {
    title: 'Tech Giants Announce Strategic AI Partnerships, Boosting IT Valuations',
    description: 'TCS and Infosys expand multi-million dollar cloud and AI migration contracts with European enterprises, signalling a revival in digital discretionary spending.',
    url: 'https://www.livemint.com/market/stock-market-news/it-rally-ai-partnerships',
    urlToImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
    publishedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    source: { name: 'Mint' },
    sentiment: null
  },
  {
    title: 'Reliance Retail and Jio Platforms Unveil Clean Energy and 5G Infrastructure Targets',
    description: 'Conglomerate outlines capital expenditure plan focusing on solar gigafactories and ultra-low latency edge computing across major metros.',
    url: 'https://www.business-standard.com/markets/reliance-green-energy-5g',
    urlToImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
    publishedAt: new Date(Date.now() - 3600000 * 9).toISOString(),
    source: { name: 'Business Standard' },
    sentiment: null
  },
  {
    title: 'Institutional Crypto ETF Inflows Cross $1.2B as Market Breadth Expands',
    description: 'Spot Bitcoin and Ethereum ETFs witnessed renewed demand from wealth managers following macroeconomic clarity on sovereign yields.',
    url: 'https://www.coindesk.com/markets/etf-inflows-record-crypto',
    urlToImage: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=800',
    publishedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    source: { name: 'CoinDesk' },
    sentiment: null
  }
];

/**
 * Fetch financial news articles
 * @param {string} [query='finance+stock+market+NSE']
 * @param {number} [pageSize=20]
 */
const getFinancialNews = async (query = 'finance+stock+market+NSE', pageSize = 20) => {
  const cacheKey = `news_articles_${query}_${pageSize}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.NEWS_API_KEY;

  // 1. Try NewsAPI if API key is provided
  if (apiKey) {
    try {
      const response = await axios.get(`${NEWS_API_URL}/everything`, {
        params: {
          q: query || 'finance stock market NSE',
          language: 'en',
          sortBy: 'publishedAt',
          pageSize: pageSize || 20,
          apiKey
        },
        timeout: 8000
      });

      const articles = response.data?.articles || [];
      if (articles.length > 0) {
        const normalized = articles.map((art) => ({
          title: art.title || '',
          description: art.description || '',
          url: art.url || '',
          urlToImage: art.urlToImage || 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800',
          publishedAt: art.publishedAt || new Date().toISOString(),
          source: {
            name: art.source?.name || 'Financial News'
          },
          sentiment: null
        }));

        cache.set(cacheKey, normalized, 300); // 5 min cache
        return normalized;
      }
    } catch (err) {
      logger.warn(`[NewsAPI] Request failed: ${err.message}. Trying fallback.`);
    }
  }

  // 2. Try GNews free endpoint fallback if GNEWS_API_KEY or fallback query
  const gnewsKey = process.env.GNEWS_API_KEY;
  if (gnewsKey) {
    try {
      const gnewsRes = await axios.get(`${GNEWS_API_URL}/search`, {
        params: {
          q: query || 'finance Indian stock market',
          lang: 'en',
          max: pageSize || 10,
          apikey: gnewsKey
        },
        timeout: 6000
      });

      const gArticles = gnewsRes.data?.articles || [];
      if (gArticles.length > 0) {
        const normalized = gArticles.map((art) => ({
          title: art.title || '',
          description: art.description || '',
          url: art.url || '',
          urlToImage: art.image || 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800',
          publishedAt: art.publishedAt || new Date().toISOString(),
          source: {
            name: art.source?.name || 'Financial News'
          },
          sentiment: null
        }));

        cache.set(cacheKey, normalized, 300);
        return normalized;
      }
    } catch (gerr) {
      logger.warn(`[GNews] Request failed: ${gerr.message}`);
    }
  }

  // 3. Fallback mock news
  const filtered = query && query !== 'finance+stock+market+NSE'
    ? MOCK_NEWS.filter(
        (a) =>
          a.title.toLowerCase().includes(query.toLowerCase()) ||
          a.description.toLowerCase().includes(query.toLowerCase())
      )
    : MOCK_NEWS;

  const result = filtered.length > 0 ? filtered : MOCK_NEWS;
  cache.set(cacheKey, result, 300); // 5 min cache
  return result;
};

/**
 * Backwards compatibility aliases
 */
const getTopHeadlines = async () => getFinancialNews('Indian stock market headline', 10);

module.exports = {
  getFinancialNews,
  getTopHeadlines,
  MOCK_NEWS_ARTICLES: MOCK_NEWS
};
