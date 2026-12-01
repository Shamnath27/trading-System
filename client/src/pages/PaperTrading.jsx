import React, { useState, useEffect } from 'react'
import {
  Wallet,
  AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import useMarketData from '../hooks/useMarketData'
import {
  getPortfolios,
  getHoldings,
  placePaperOrder,
  getTransactions
} from '../api/portfolio'
import PriceChart from '../components/shared/PriceChart'
import DataFreshnessBadge from '../components/shared/DataFreshnessBadge'

export const PaperTrading = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE')
  const [side, setSide] = useState('buy') // 'buy' | 'sell'
  const [orderType, setOrderType] = useState('market') // 'market' | 'limit'
  const [quantity, setQuantity] = useState(10)
  const [limitPrice, setLimitPrice] = useState(2748)
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [portfolio, setPortfolio] = useState(null)
  const [holdings, setHoldings] = useState([])
  const [recentOrders, setRecentOrders] = useState([])

  // Live market data hook
  const { quote, candles, lastUpdated, feedStatus } = useMarketData(selectedSymbol, '1d', 'stock', 8000)

  const loadData = async () => {
    try {
      const plist = await getPortfolios()
      const p = plist[0]
      setPortfolio(p)

      if (p) {
        const [hRes, txRes] = await Promise.all([
          getHoldings(p._id),
          getTransactions(p._id)
        ])
        if (hRes?.holdings) setHoldings(hRes.holdings)
        if (txRes) setRecentOrders(txRes)
      }
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (quote?.price) {
      setLimitPrice(Number(quote.price))
    }
  }, [quote])

  const executionPrice = orderType === 'market' ? quote?.price || 2748.50 : Number(limitPrice)
  const estimatedCost = (executionPrice * Number(quantity || 0))
  const cashBalance = portfolio?.cashBalance || 84320.00
  const canAfford = side === 'sell' || cashBalance >= estimatedCost

  const handleExecuteOrder = async (e) => {
    e.preventDefault()
    if (!canAfford) {
      toast.error('Insufficient cash balance for this simulated buy order!')
      return
    }

    setIsSubmitting(true)
    try {
      await placePaperOrder({
        portfolioId: portfolio?._id || 'portfolio-primary',
        symbol: selectedSymbol,
        side,
        quantity: Number(quantity),
        orderType,
        limitPrice: orderType === 'limit' ? Number(limitPrice) : undefined,
        assetType: selectedSymbol === 'BTC' ? 'crypto' : 'stock'
      })

      toast.success(
        `Successfully placed ${side.toUpperCase()} order for ${quantity} ${selectedSymbol}!`
      )
      setNotes('')
      loadData()
    } catch (err) {
      toast.error(err.message || 'Order execution failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClosePosition = async (holding) => {
    try {
      await placePaperOrder({
        portfolioId: portfolio?._id || 'portfolio-primary',
        symbol: holding.symbol,
        side: 'sell',
        quantity: holding.quantity,
        orderType: 'market',
        assetType: holding.assetType || 'stock'
      })
      toast.success(`Closed entire position of ${holding.quantity} ${holding.symbol}`)
      loadData()
    } catch (err) {
      toast.error('Failed to close position')
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-white/[0.04]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Paper Trading Cockpit
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Execute simulated market and limit orders with live quotes and zero financial risk
          </p>
        </div>

        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
          <Wallet className="w-4 h-4 text-emerald-400" />
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Available Cash
            </span>
            <span className="text-sm font-bold font-mono text-white">
              ₹{cashBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Top Banner: Selected Symbol Live Price & Mini Chart */}
      <div className="glass-card p-5 border border-white/10 bg-[#151920]/80 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black text-white font-mono">{selectedSymbol}</span>
            <DataFreshnessBadge lastUpdated={lastUpdated} isConnected={feedStatus === 'LIVE'} />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-white font-mono">
              ₹{quote?.price ? Number(quote.price).toFixed(2) : '2748.50'}
            </span>
            <span
              className={`text-xs font-bold font-mono ${
                (quote?.changePercent || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {(quote?.changePercent || 0) >= 0 ? '+' : ''}{quote?.changePercent || '1.19'}%
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Bid: ₹{((quote?.price || 2748) * 0.999).toFixed(2)} • Ask: ₹{((quote?.price || 2748) * 1.001).toFixed(2)}
          </p>
        </div>

        <div className="lg:col-span-7 h-28">
          <PriceChart data={candles} type="area" height={110} />
        </div>
      </div>

      {/* Main Grid: Left (Tables) & Right (Order Form) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side (7 cols): Open Positions & Recent Orders */}
        <div className="lg:col-span-7 space-y-6">
          {/* Open Positions Table */}
          <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Open Positions ({holdings.length})
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">Click close to exit at market</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-3">Symbol</th>
                    <th className="py-3 px-3 text-right">Qty</th>
                    <th className="py-3 px-3 text-right">Entry</th>
                    <th className="py-3 px-3 text-right">Current</th>
                    <th className="py-3 px-3 text-right">P&L</th>
                    <th className="py-3 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {holdings.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-500">
                        No active open positions. Place an order on the right.
                      </td>
                    </tr>
                  ) : (
                    holdings.map((h) => {
                      const isUp = (h.unrealizedPnL || 0) >= 0
                      return (
                        <tr key={h._id || h.symbol} className="hover:bg-white/[0.02]">
                          <td className="py-3 px-3 font-bold text-white font-mono">{h.symbol}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-300">{h.quantity}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-400">₹{h.avgCostPrice?.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-white">₹{h.currentPrice?.toFixed(2)}</td>
                          <td className={`py-3 px-3 text-right font-mono font-bold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {isUp ? '+' : ''}₹{h.unrealizedPnL?.toFixed(2)}
                            <span className="block text-[10px] font-normal">
                              ({isUp ? '+' : ''}{h.unrealizedPnLPercent}%)
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              onClick={() => handleClosePosition(h)}
                              className="px-2.5 py-1 text-[11px] font-semibold text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 rounded-md transition-colors border border-rose-500/20"
                            >
                              Close
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Executed Orders */}
          <div className="glass-card border border-white/10 bg-[#151920]/80 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Recent Order Fills
              </h3>
            </div>
            <div className="overflow-x-auto max-h-56">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Side</th>
                    <th className="py-2.5 px-3">Symbol</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {recentOrders.slice(0, 5).map((o) => (
                    <tr key={o._id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                        {new Date(o.executedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`text-[9px] font-bold font-mono ${o.type === 'buy' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {o.type?.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-white">{o.symbol}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-300">{o.quantity}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-white font-semibold">₹{o.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Side (5 cols): Order Form Panel */}
        <div className="lg:col-span-5 glass-card p-6 border border-white/10 bg-[#151920]/90 shadow-2xl relative">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white mb-4 flex items-center justify-between">
            <span>Order Ticket</span>
            <span className="text-[9px] text-slate-500 font-mono">Simulated</span>
          </h2>

          <form onSubmit={handleExecuteOrder} className="space-y-4">
            {/* Symbol Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Instrument
              </label>
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500/50"
              >
                {['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'BTC', 'ETH'].map((s) => (
                  <option key={s} value={s} className="bg-[#151920] text-white">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Side Toggle: BUY (green) / SELL (red) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Trade Direction
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.02] rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => setSide('buy')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    side === 'buy'
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  BUY (LONG)
                </button>
                <button
                  type="button"
                  onClick={() => setSide('sell')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    side === 'sell'
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SELL (SHORT)
                </button>
              </div>
            </div>

            {/* Order Type Toggle: Market / Limit */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Order Type
                </label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value)}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-emerald-500/50"
                >
                  <option value="market" className="bg-[#151920]">Market</option>
                  <option value="limit" className="bg-[#151920]">Limit</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500/50"
                  required
                />
              </div>
            </div>

            {/* Limit Price Input (Shown only for Limit orders) */}
            {orderType === 'limit' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Limit Price (₹)
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500/50"
                  required
                />
              </div>
            )}

            {/* Notes Textarea */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Strategy Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Log reason for entry (e.g. 50 EMA bounce + bullish RSI divergence)..."
                rows="2"
                className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* Summary Box */}
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Unit Price:</span>
                <span className="text-white">₹{executionPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estimated Cost:</span>
                <span className="text-white">₹{estimatedCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Available Cash:</span>
                <span className={canAfford ? 'text-emerald-400' : 'text-rose-400'}>
                  ₹{cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {!canAfford && (
              <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 p-2 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Insufficient balance for this order size.</span>
              </div>
            )}

            {/* Place Order Button */}
            <button
              type="submit"
              disabled={isSubmitting || !canAfford}
              className={`w-full py-3 rounded-xl font-bold text-xs transition-all shadow-lg font-sans disabled:opacity-50 ${
                side === 'buy'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                  : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20'
              }`}
            >
              {isSubmitting
                ? 'Submitting to Simulator...'
                : `Place Simulated ${side.toUpperCase()} Order`}
            </button>

            {/* Micro Risk Disclaimer */}
            <p className="text-[10px] text-slate-500 text-center leading-normal">
              Educational simulation only. No real money or exchange broker accounts are debited.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PaperTrading
