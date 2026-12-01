import React, { useEffect } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import useMarketStore from '../../store/marketStore'

export const TickerStrip = () => {
  const overview = useMarketStore((s) => s.overview)
  const fetchOverview = useMarketStore((s) => s.fetchOverview)

  useEffect(() => {
    fetchOverview()
  }, [fetchOverview])

  // ✅ Guard: ensure both are arrays regardless of server shape
  const indices = Array.isArray(overview?.indices) ? overview.indices : []
  const cryptos = Array.isArray(overview?.crypto) ? overview.crypto : []

  // Combine key items for the ticker
  const items = [
    ...indices.map((i) => ({
      symbol: i.symbol,
      name: i.name,
      price: i.value !== undefined ? i.value : i.price,
      changePercent: i.changePercent,
      isCrypto: false
    })),
    ...cryptos.map((c) => ({
      symbol: c.symbol,
      name: c.name,
      price: c.price,
      changePercent: c.changePercent,
      isCrypto: true
    }))
  ]

  // Double items for seamless infinite ticker loop
  const tickerItems = [...items, ...items]

  if (items.length === 0) return null

  return (
    <div className="sticky top-0 z-30 w-full overflow-hidden bg-[#0d0f14] border-b border-white/[0.05] h-9 flex items-center select-none shrink-0">
      <div className="ticker-strip flex items-center gap-8 px-4">
        {tickerItems.map((item, idx) => {
          const isUp = (item.changePercent || 0) >= 0
          return (
            <div
              key={`${item.symbol}-${idx}`}
              className="inline-flex items-center gap-2 text-xs font-mono whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity"
            >
              <span className="font-bold text-slate-200">{item.symbol}</span>
              <span className="text-white">
                {item.isCrypto ? '$' : '₹'}
                {typeof item.price === 'number'
                  ? item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                  : item.price}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 font-semibold text-[11px] ${
                  isUp ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isUp ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {isUp ? '+' : ''}
                {item.changePercent}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TickerStrip
