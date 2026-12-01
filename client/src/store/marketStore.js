import { create } from 'zustand'
import {
  getQuote,
  getOverview,
  getGainersLosers,
  getWatchlist,
  addToWatchlist as apiAddToWatchlist,
  removeFromWatchlist as apiRemoveFromWatchlist,
  FALLBACK_INDICES,
  FALLBACK_STOCKS,
  FALLBACK_CRYPTO
} from '../api/market'

const useMarketStore = create((set, get) => ({
  quotes: {},
  watchlist: ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'BTC'],
  overview: {
    indices: FALLBACK_INDICES,
    crypto: FALLBACK_CRYPTO,
    topMovers: { gainers: FALLBACK_STOCKS.slice(0, 4), losers: FALLBACK_STOCKS.slice(6, 10) }
  },
  topMovers: {
    gainers: FALLBACK_STOCKS.filter((s) => s.changePercent > 0).slice(0, 5),
    losers: FALLBACK_STOCKS.filter((s) => s.changePercent < 0).slice(0, 5)
  },
  isConnected: false,
  isLoading: false,

  setIsConnected: (connected) => set({ isConnected: connected }),

  updateQuote: (symbol, data) =>
    set((state) => ({
      quotes: {
        ...state.quotes,
        [symbol.toUpperCase()]: {
          ...(state.quotes[symbol.toUpperCase()] || {}),
          ...data,
          lastUpdated: Date.now()
        }
      }
    })),

  fetchQuote: async (symbol, type = 'stock') => {
    if (!symbol) return null
    const cleanSym = symbol.toUpperCase()
    try {
      const quote = await getQuote(cleanSym, type)
      if (quote) {
        set((state) => ({
          quotes: {
            ...state.quotes,
            [cleanSym]: { ...quote, lastUpdated: Date.now() }
          }
        }))
        return quote
      }
    } catch (err) {
      console.error(`Failed to fetch quote for ${cleanSym}:`, err)
    }
    return null
  },

  fetchOverview: async () => {
    set({ isLoading: true })
    try {
      const [overviewData, moversData] = await Promise.all([
        getOverview(),
        getGainersLosers()
      ])

      if (overviewData) {
        // ✅ Normalise: server may return indices as array OR legacy object shape
        const rawIndices = overviewData.indices
        const indicesArr = Array.isArray(rawIndices)
          ? rawIndices
          : rawIndices?.all && Array.isArray(rawIndices.all)
            ? rawIndices.all
            : FALLBACK_INDICES

        // ✅ Normalise: server may return crypto as array OR object { btc, eth }
        const rawCrypto = overviewData.crypto
        const cryptoArr = Array.isArray(rawCrypto)
          ? rawCrypto
          : rawCrypto
            ? Object.values(rawCrypto).filter(
                (c) => c && typeof c === 'object' && c.symbol
              )
            : FALLBACK_CRYPTO

        set({
          overview: {
            indices: indicesArr,
            crypto: cryptoArr,
            topMovers: overviewData.topMovers || {
              gainers: FALLBACK_STOCKS.slice(0, 4),
              losers: FALLBACK_STOCKS.slice(6, 10)
            }
          }
        })
      }

      if (moversData) {
        // ✅ Normalise movers: ensure gainers/losers are arrays
        set({
          topMovers: {
            gainers: Array.isArray(moversData.gainers) ? moversData.gainers : FALLBACK_STOCKS.filter(s => s.changePercent > 0).slice(0, 5),
            losers: Array.isArray(moversData.losers) ? moversData.losers : FALLBACK_STOCKS.filter(s => s.changePercent < 0).slice(0, 5)
          }
        })
      }
    } catch (err) {
      console.error('Failed to fetch market overview:', err)
    } finally {
      set({ isLoading: false })
    }
  },

  fetchWatchlist: async () => {
    try {
      const wl = await getWatchlist()
      if (wl?.symbols && Array.isArray(wl.symbols)) {
        set({ watchlist: wl.symbols })
      }
    } catch (err) {
      console.error('Failed to fetch watchlist:', err)
    }
  },

  addToWatchlist: async (symbol) => {
    const cleanSym = symbol.toUpperCase()
    const { watchlist } = get()
    if (!watchlist.includes(cleanSym)) {
      set({ watchlist: [...watchlist, cleanSym] })
      try {
        await apiAddToWatchlist(cleanSym)
      } catch (e) {
        // Optimistic UI maintained
      }
    }
  },

  removeFromWatchlist: async (symbol) => {
    const cleanSym = symbol.toUpperCase()
    const { watchlist } = get()
    set({ watchlist: watchlist.filter((s) => s !== cleanSym) })
    try {
      await apiRemoveFromWatchlist(cleanSym)
    } catch (e) {
      // Optimistic UI maintained
    }
  }
}))

export default useMarketStore
export { useMarketStore }
