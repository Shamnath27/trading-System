import React from 'react'
import { useNavigate } from 'react-router-dom'
import MetricCard from '../shared/MetricCard'

export const MarketOverviewCards = ({ indices = [], crypto = [] }) => {
  const navigate = useNavigate()

  // ✅ Guard: normalise to array regardless of what parent passes
  const indicesArr = Array.isArray(indices) ? indices : []
  const cryptoArr  = Array.isArray(crypto)  ? crypto  : []

  // Select top 5 primary market markers: NIFTY50, SENSEX, BANKNIFTY, BTC, INDIAVIX
  const nifty = indicesArr.find((i) => i.symbol === 'NIFTY50' || i.symbol === 'NIFTY_50') || {
    symbol: 'NIFTY50', name: 'Nifty 50', value: 24856.30, changePercent: 0.58
  }
  const sensex = indicesArr.find((i) => i.symbol === 'SENSEX') || {
    symbol: 'SENSEX', name: 'BSE Sensex', value: 81785.50, changePercent: 0.60
  }
  const bankNifty = indicesArr.find((i) => i.symbol === 'BANKNIFTY') || {
    symbol: 'BANKNIFTY', name: 'Bank Nifty', value: 52340.80, changePercent: 0.41
  }
  const btc = cryptoArr.find((c) => c.symbol === 'BTC') || {
    symbol: 'BTC', name: 'Bitcoin', price: 67840.50, changePercent: 2.14
  }
  const vix = indicesArr.find((i) => i.symbol === 'INDIAVIX' || i.symbol === 'INDIA_VIX' || i.symbol === 'INDIA VIX') || {
    symbol: 'INDIA VIX', name: 'Volatility Index', value: 13.85, changePercent: -4.28
  }

  const cards = [
    {
      title: 'NIFTY 50',
      value: nifty.value?.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
      prefix: '₹',
      change: nifty.changePercent,
      isPositive: (nifty.changePercent || 0) >= 0,
      subtext: 'NSE Benchmark',
      symbol: 'NIFTY50',
      sparkline: [24710, 24750, 24730, 24800, 24790, 24830, 24856]
    },
    {
      title: 'SENSEX',
      value: sensex.value?.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
      prefix: '₹',
      change: sensex.changePercent,
      isPositive: (sensex.changePercent || 0) >= 0,
      subtext: 'BSE Core Index',
      symbol: 'SENSEX',
      sparkline: [81200, 81400, 81350, 81600, 81500, 81700, 81785]
    },
    {
      title: 'BANK NIFTY',
      value: bankNifty.value?.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
      prefix: '₹',
      change: bankNifty.changePercent,
      isPositive: (bankNifty.changePercent || 0) >= 0,
      subtext: 'Banking Sector',
      symbol: 'BANKNIFTY',
      sparkline: [52100, 52150, 52200, 52180, 52290, 52340]
    },
    {
      title: 'BITCOIN',
      value: btc.price?.toLocaleString('en-US', { maximumFractionDigits: 2 }),
      prefix: '$',
      change: btc.changePercent,
      isPositive: (btc.changePercent || 0) >= 0,
      subtext: 'Crypto Market',
      symbol: 'BTC',
      sparkline: [66200, 66800, 66500, 67100, 67400, 67840]
    },
    {
      title: 'INDIA VIX',
      value: vix.value !== undefined ? vix.value.toFixed(2) : vix.price?.toFixed(2) || '13.85',
      prefix: '',
      change: vix.changePercent,
      // For VIX, lower volatility is typically seen as market stability
      isPositive: (vix.changePercent || 0) <= 0,
      subtext: 'Market Fear Gauge',
      symbol: 'INDIAVIX',
      sparkline: [14.6, 14.4, 14.2, 14.0, 13.9, 13.85]
    }
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {cards.map((item) => (
        <div
          key={item.symbol}
          onClick={() => navigate(`/analysis/${item.symbol}`)}
          className="cursor-pointer"
        >
          <MetricCard
            title={item.title}
            value={item.value}
            prefix={item.prefix}
            change={item.change}
            isPositive={item.isPositive}
            subtext={item.subtext}
            sparklineData={item.sparkline}
          />
        </div>
      ))}
    </div>
  )
}

export default MarketOverviewCards
