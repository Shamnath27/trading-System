import api from './axios'

const FALLBACK_NEWS = [
  {
    id: 'news-1',
    title: 'RBI Monetary Policy Committee Maintains Repo Rate at 6.5%, Projects 7.2% GDP Growth',
    source: 'Financial Express',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    sentiment: 'Positive',
    sentimentScore: 0.72,
    category: 'Economy',
    symbols: ['NIFTY50', 'BANKNIFTY'],
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 'news-2',
    title: 'Reliance Industries Plans Mega Investment in AI Supercomputing and 5G Infrastructure',
    source: 'Mint',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    sentiment: 'Positive',
    sentimentScore: 0.85,
    category: 'Markets',
    symbols: ['RELIANCE'],
    image: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 'news-3',
    title: 'IT Large-Caps Gain Traction on Strong US Tech Guidance and Cloud Spending Rebound',
    source: 'Economic Times',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    sentiment: 'Positive',
    sentimentScore: 0.64,
    category: 'Earnings',
    symbols: ['TCS', 'INFY'],
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 'news-4',
    title: 'Bitcoin Surges Above $67,000 as Institutional ETF Inflows Break Monthly Records',
    source: 'CoinDesk',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    sentiment: 'Bullish',
    sentimentScore: 0.91,
    category: 'Crypto',
    symbols: ['BTC', 'ETH'],
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 'news-5',
    title: 'Auto Sector Registers Mixed Monthly Sales; EV Segment Continues Triple-Digit Surge',
    source: 'Business Standard',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000 * 16).toISOString(),
    sentiment: 'Neutral',
    sentimentScore: 0.12,
    category: 'Markets',
    symbols: ['TATAMOTORS'],
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=60'
  }
]

const FALLBACK_CALENDAR = [
  { event: 'RBI Monetary Policy Decision', date: 'Oct 24, 2026', impact: 'High', expected: '6.50%', previous: '6.50%' },
  { event: 'Nifty Monthly F&O Expiry', date: 'Oct 29, 2026', impact: 'High', expected: 'High Volatility', previous: '-' },
  { event: 'US Fed Interest Rate Decision', date: 'Nov 06, 2026', impact: 'High', expected: '-25 bps', previous: '5.00%' },
  { event: 'India CPI Inflation Data', date: 'Nov 12, 2026', impact: 'Medium', expected: '4.8%', previous: '5.1%' }
]

const normalizeNewsItem = (art, idx = 0) => {
  if (!art || typeof art !== 'object') return art
  const sourceName =
    typeof art.source === 'object' && art.source !== null
      ? art.source.name || art.source.id || 'Financial News'
      : art.source || 'Financial News'

  return {
    ...art,
    id: art.id || art._id || `news-${idx}-${Date.now()}`,
    source: String(sourceName),
    category: typeof art.category === 'string' ? art.category : 'Markets',
    image: art.image || art.urlToImage || ''
  }
}

export const getNews = async (symbol = '', category = '') => {
  try {
    const res = await api.get(`/news?symbol=${symbol}&category=${category}`)
    if (res.data?.success && Array.isArray(res.data?.data)) {
      return res.data.data.map(normalizeNewsItem)
    }
  } catch (err) {
    // Fallback
  }

  let filtered = [...FALLBACK_NEWS]
  if (symbol) {
    filtered = filtered.filter((n) => n.symbols?.includes(symbol.toUpperCase()))
  }
  if (category && category !== 'All') {
    filtered = filtered.filter((n) => n.category.toLowerCase() === category.toLowerCase())
  }
  return filtered.length > 0 ? filtered : FALLBACK_NEWS
}

export const getEconomicCalendar = async () => {
  try {
    const res = await api.get('/news/calendar')
    if (res.data?.success && res.data?.data) return res.data.data
  } catch (err) {
    // Fallback
  }
  return FALLBACK_CALENDAR
}
