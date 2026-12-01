import api from './axios'

const FALLBACK_ENTRIES = [
  {
    _id: 'journal-1',
    title: 'Disciplined breakout long on INFY',
    content: 'Waited for 15-minute candle to close above 1880 resistance before triggering entry. Maintained strict 1% risk limit. Trailed stop loss as price reached 1895.',
    strategy: 'Breakout Momentum',
    emotions: ['confident', 'neutral'],
    mistakes: 'Exited 50% slightly premature before target 2.',
    lessons: 'Patience pays on consolidation breaks with volume.',
    rating: 4,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    trade: {
      symbol: 'INFY',
      side: 'long',
      entryPrice: 1880.00,
      exitPrice: 1895.40,
      pnl: 2308.00,
      pnlPercent: 6.48,
      status: 'closed'
    }
  },
  {
    _id: 'journal-2',
    title: 'HDFC Bank Range Reversal at Demand Zone',
    content: 'Identified bullish divergence on 1h RSI near 1610 support level. Placed limit buy order. Market bounced with institutional buying in private banks.',
    strategy: 'Support Reversal',
    emotions: ['confident'],
    mistakes: 'None - executed according to trading plan.',
    lessons: 'Confluence of RSI divergence and horizontal demand zone creates high edge.',
    rating: 5,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    trade: {
      symbol: 'HDFCBANK',
      side: 'long',
      entryPrice: 1610.50,
      exitPrice: 1682.30,
      pnl: 1795.00,
      pnlPercent: 4.46,
      status: 'closed'
    }
  }
]

export const getJournalEntries = async (page = 1, limit = 20) => {
  try {
    const res = await api.get(`/journal?page=${page}&limit=${limit}`)
    if (res.data?.success && res.data?.data) return res.data.data
  } catch (err) {
    // Fallback
  }
  return FALLBACK_ENTRIES
}

export const createJournalEntry = async (data) => {
  try {
    const res = await api.post('/journal', data)
    if (res.data?.success) return res.data.data
  } catch (err) {
    // Fallback
  }
  return {
    _id: 'journal-' + Date.now(),
    ...data,
    createdAt: new Date().toISOString()
  }
}

export const getJournalStats = async () => {
  try {
    const res = await api.get('/journal/stats')
    if (res.data?.success && res.data?.data) return res.data.data
  } catch (err) {
    // Fallback
  }
  return {
    totalEntries: 24,
    averageRating: 4.2,
    topStrategies: [
      { name: 'Breakout Momentum', count: 12, winRate: 75 },
      { name: 'Support Reversal', count: 8, winRate: 70 },
      { name: 'Trend Following', count: 4, winRate: 66 }
    ],
    commonEmotions: ['confident', 'calm', 'disciplined']
  }
}
