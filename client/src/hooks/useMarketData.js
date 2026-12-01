import { useState, useEffect, useCallback, useRef } from 'react'
import { getQuote, getCandles } from '../api/market'
import useMarketStore from '../store/marketStore'

export const useMarketData = (symbol = 'RELIANCE', interval = '1d', type = 'stock', refreshIntervalMs = 10000) => {
  const [quote, setQuote] = useState(null)
  const [candles, setCandles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const isConnected = useMarketStore((s) => s.isConnected)
  const liveQuote = useMarketStore((s) => s.quotes[symbol?.toUpperCase()])
  const timerRef = useRef(null)

  const fetchData = useCallback(async (isInitial = false) => {
    if (!symbol) return
    if (isInitial) setIsLoading(true)
    setError(null)

    try {
      const [fetchedQuote, fetchedCandles] = await Promise.all([
        getQuote(symbol, type),
        getCandles(symbol, interval, type)
      ])

      if (fetchedQuote) {
        setQuote(fetchedQuote)
        setLastUpdated(Date.now())
      }
      if (fetchedCandles && fetchedCandles.length > 0) {
        setCandles(fetchedCandles)
      }
    } catch (err) {
      setError(err.message || 'Error loading market data')
    } finally {
      setIsLoading(false)
    }
  }, [symbol, interval, type])

  useEffect(() => {
    fetchData(true)

    if (refreshIntervalMs > 0) {
      timerRef.current = setInterval(() => {
        fetchData(false)
      }, refreshIntervalMs)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [fetchData, refreshIntervalMs])

  // Sync with live socket quote if available
  useEffect(() => {
    if (liveQuote) {
      setQuote((prev) => ({
        ...(prev || {}),
        ...liveQuote
      }))
      setLastUpdated(liveQuote.lastUpdated || Date.now())
    }
  }, [liveQuote])

  // Derive feed freshness status
  const now = Date.now()
  const ageMs = lastUpdated ? now - lastUpdated : 999999
  let feedStatus = 'LIVE'
  if (!isConnected && ageMs > 30000) {
    feedStatus = 'DISCONNECTED'
  } else if (ageMs > 60000) {
    feedStatus = 'STALE'
  } else if (ageMs > 15000) {
    feedStatus = 'DELAYED'
  }

  return {
    quote,
    candles,
    isLoading,
    error,
    refresh: () => fetchData(false),
    lastUpdated,
    feedStatus
  }
}

export default useMarketData
