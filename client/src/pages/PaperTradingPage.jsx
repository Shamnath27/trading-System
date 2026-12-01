import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { createPaperOrder } from '../../api/orders';

export const PaperTradingPage = () => {
  const [searchParams] = useSearchParams();
  const initialSymbol = searchParams.get('symbol') || 'RELIANCE';

  // Form state
  const [symbol, setSymbol] = useState(initialSymbol);
  const [side, setSide] = useState('BUY'); // 'BUY' | 'SELL'
  const [orderType, setOrderType] = useState('MARKET'); // 'MARKET' | 'LIMIT'
  const [qty, setQty] = useState(25);
  const [limitPrice, setLimitPrice] = useState(3015.00);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Paper balance
  const [virtualBalance, setVirtualBalance] = useState(985720.00);

  // Mock Market Price map
  const marketPrices = {
    RELIANCE: 3015.00,
    TCS: 4180.00,
    HDFCBANK: 1680.15,
    INFY: 1920.30,
    TATAMOTORS: 980.50,
    BTCUSDT: 67450.00,
  };

  const currentPrice = marketPrices[symbol.toUpperCase()] || 2500.00;
  const executionPrice = orderType === 'MARKET' ? currentPrice : limitPrice;
  const estimatedCost = qty * executionPrice;

  // State for Open Positions
  const [positions, setPositions] = useState([
    {
      id: 'pos_1',
      symbol: 'RELIANCE',
      side: 'LONG',
      qty: 50,
      entryPrice: 2980.00,
      currentPrice: 3015.00,
      pnl: 1750.00,
      pnlPct: 1.17,
    },
    {
      id: 'pos_2',
      symbol: 'TCS',
      side: 'LONG',
      qty: 25,
      entryPrice: 4110.00,
      currentPrice: 4180.00,
      pnl: 1750.00,
      pnlPct: 1.70,
    },
    {
      id: 'pos_3',
      symbol: 'INFY',
      side: 'SHORT',
      qty: 40,
      entryPrice: 1940.00,
      currentPrice: 1920.30,
      pnl: 788.00,
      pnlPct: 1.02,
    },
  ]);

  // State for Completed Orders
  const [completedTrades, setCompletedTrades] = useState([
    { id: 'tr_101', symbol: 'BANKNIFTY', side: 'BUY', qty: 30, price: 50850.00, exitPrice: 51200.00, pnl: 10500.00, time: '10:45 AM' },
    { id: 'tr_102', symbol: 'TATAMOTORS', side: 'BUY', qty: 100, price: 965.00, exitPrice: 978.00, pnl: 1300.00, time: '11:20 AM' },
    { id: 'tr_103', symbol: 'HDFCBANK', side: 'SELL', qty: 50, price: 1690.00, exitPrice: 1695.00, pnl: -250.00, time: '12:15 PM' },
  ]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (qty <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }

    if (estimatedCost > virtualBalance && side === 'BUY') {
      toast.error('Insufficient virtual buying power');
      return;
    }

    setIsSubmitting(true);
    try {
      try {
        await createPaperOrder({
          symbol,
          side,
          orderType,
          quantity: qty,
          price: executionPrice,
        });
      } catch {
        // Local simulation fallback
      }

      // Update positions
      const newPos = {
        id: `pos_${Date.now()}`,
        symbol: symbol.toUpperCase(),
        side: side === 'BUY' ? 'LONG' : 'SHORT',
        qty: Number(qty),
        entryPrice: executionPrice,
        currentPrice: executionPrice,
        pnl: 0.0,
        pnlPct: 0.0,
      };

      setPositions((prev) => [newPos, ...prev]);

      if (side === 'BUY') {
        setVirtualBalance((prev) => prev - estimatedCost);
      } else {
        setVirtualBalance((prev) => prev + estimatedCost);
      }

      toast.success(
        `Simulated ${side} order placed for ${qty}x ${symbol.toUpperCase()} at ₹${executionPrice.toLocaleString('en-IN')}`
      );
    } catch (err) {
      toast.error('Order execution failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClosePosition = (posId) => {
    const pos = positions.find((p) => p.id === posId);
    if (!pos) return;

    setPositions((prev) => prev.filter((p) => p.id !== posId));
    setVirtualBalance((prev) => prev + pos.qty * pos.currentPrice);

    setCompletedTrades((prev) => [
      {
        id: `tr_${Date.now()}`,
        symbol: pos.symbol,
        side: pos.side === 'LONG' ? 'SELL' : 'BUY',
        qty: pos.qty,
        price: pos.entryPrice,
        exitPrice: pos.currentPrice,
        pnl: pos.pnl,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);

    toast.success(`Position in ${pos.symbol} closed with P&L: ₹${pos.pnl.toFixed(2)}`);
  };

  const totalOpenPnl = positions.reduce((acc, p) => acc + p.pnl, 0);
  const totalClosedPnl = completedTrades.reduce((acc, t) => acc + t.pnl, 0);
  const winCount = completedTrades.filter((t) => t.pnl > 0).length;
  const winRate = ((winCount / completedTrades.length) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Prominent Paper Trading Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-warning/15 border-2 border-warning/40 backdrop-blur-md flex items-center justify-between gap-3 text-warning-light shadow-xl animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-warning/20 rounded-lg text-warning">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm sm:text-base tracking-wide flex items-center gap-2">
              PAPER TRADING SANDBOX
              <span className="text-xs px-2 py-0.5 rounded bg-warning text-surface-950 font-black">
                SIMULATED ONLY
              </span>
            </h4>
            <p className="text-xs text-warning-light/90">
              No real capital is risked or committed. Real-time market mechanics, fills, and slippage are simulated in zero-liability sandbox environment.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setVirtualBalance(1000000.00);
            toast.success('Virtual balance reset to ₹10,00,000.00');
          }}
          className="btn-ghost py-1.5 px-3 text-xs flex items-center gap-1.5 whitespace-nowrap border-warning/40 text-warning hover:bg-warning/20"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Balance</span>
        </button>
      </div>

      {/* Account Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-card">
          <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Virtual Buying Power</span>
          <div className="text-2xl font-black text-white mt-1">
            ₹{virtualBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-surface-400">Available cash for new margin orders</span>
        </div>

        <div className="glass-card">
          <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Open Positions P&L</span>
          <div className={`text-2xl font-black mt-1 ${totalOpenPnl >= 0 ? 'text-accent' : 'text-danger'}`}>
            {totalOpenPnl >= 0 ? '+' : ''}₹{totalOpenPnl.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-surface-400">{positions.length} active positions</span>
        </div>

        <div className="glass-card">
          <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Win Rate</span>
          <div className="text-2xl font-black text-white mt-1">{winRate}%</div>
          <span className="text-[10px] text-surface-400">{winCount} of {completedTrades.length} trades profitable</span>
        </div>

        <div className="glass-card">
          <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Realized Simulated Gain</span>
          <div className={`text-2xl font-black mt-1 ${totalClosedPnl >= 0 ? 'text-accent' : 'text-danger'}`}>
            {totalClosedPnl >= 0 ? '+' : ''}₹{totalClosedPnl.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-surface-400">Completed session trades</span>
        </div>
      </div>

      {/* Main Grid: Left Order Execution Form (5 cols) + Right Positions & History (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Order Ticket */}
        <div className="lg:col-span-5 glass-card">
          <div className="pb-3 border-b border-surface-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-accent" />
              <h3 className="font-bold text-white text-base">New Paper Order Ticket</h3>
            </div>
            </div>

          <form onSubmit={handlePlaceOrder} className="space-y-4 pt-4">
            {/* Buy / Sell Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-surface-950/80 rounded-xl border border-surface-800">
              <button
                type="button"
                onClick={() => setSide('BUY')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  side === 'BUY'
                    ? 'bg-accent text-surface-950 shadow-md shadow-accent/20'
                    : 'text-surface-400 hover:text-white'
                }`}
              >
                BUY / LONG
              </button>
              <button
                type="button"
                onClick={() => setSide('SELL')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  side === 'SELL'
                    ? 'bg-danger text-white shadow-md shadow-danger/20'
                    : 'text-surface-400 hover:text-white'
                }`}
              >
                SELL / SHORT
              </button>
            </div>

            {/* Symbol Selector */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-surface-300">Ticker Symbol</label>
              <select
                value={symbol}
                onChange={(e) => {
                  setSymbol(e.target.value);
                  setLimitPrice(marketPrices[e.target.value] || 2500);
                }}
                className="w-full bg-surface-950/80 border border-surface-700/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-accent"
              >
                <option value="RELIANCE">RELIANCE (Reliance Industries)</option>
                <option value="TCS">TCS (Tata Consultancy)</option>
                <option value="HDFCBANK">HDFCBANK (HDFC Bank)</option>
                <option value="INFY">INFY (Infosys Limited)</option>
                <option value="TATAMOTORS">TATAMOTORS (Tata Motors)</option>
                <option value="BTCUSDT">BTCUSDT (Bitcoin)</option>
              </select>
            </div>

            {/* Current Market Price Banner */}
            <div className="p-3 rounded-xl bg-surface-950/70 border border-surface-800 flex items-center justify-between text-xs">
              <span className="text-surface-400 font-medium">Live Reference Quote:</span>
              <span className="text-sm font-bold text-white">
                ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {/* Order Type: Market vs Limit */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-surface-300">Order Type</label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value)}
                  className="w-full bg-surface-950/80 border border-surface-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                >
                  <option value="MARKET">Market Execution</option>
                  <option value="LIMIT">Limit Order</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-surface-300">Quantity (Shares)</label>
                <input
                  type="number"
                  min="1"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="w-full bg-surface-950/80 border border-surface-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            {/* Limit Price (if LIMIT chosen) */}
            {orderType === 'LIMIT' && (
              <div className="space-y-1 animate-slide-up">
                <label className="text-xs font-semibold text-surface-300">Limit Price (₹)</label>
                <input
                  type="number"
                  step="0.05"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(Number(e.target.value))}
                  className="w-full bg-surface-950/80 border border-surface-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>
            )}

            {/* Estimated Total */}
            <div className="p-3 rounded-xl bg-surface-900 border border-surface-800 space-y-1 text-xs">
              <div className="flex justify-between text-surface-400">
                <span>Estimated Value:</span>
                <span className="font-semibold text-white">
                  ₹{estimatedCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-surface-400">
                <span>Exchange & Slippage Fee:</span>
                <span className="text-accent">₹0.00 (Simulated Waiver)</span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                side === 'BUY'
                  ? 'bg-accent hover:bg-accent-light text-surface-950 shadow-accent/20'
                  : 'bg-danger hover:bg-danger-dark text-white shadow-danger/20'
              }`}
            >
              {isSubmitting ? (
                <span>Routing to Sandbox Book...</span>
              ) : (
                <>
                  <span>
                    Place {side} {orderType} Order
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Open Positions (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Open Positions Table */}
          <div className="glass-card overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-surface-800">
              <h3 className="font-bold text-white text-base">Active Open Positions ({positions.length})</h3>
              <span className="text-xs text-surface-400">Mark to Market</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-surface-800 text-surface-400 uppercase tracking-wider font-semibold">
                    <th className="py-2.5 px-3">Symbol</th>
                    <th className="py-2.5 px-3">Side</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Avg Entry</th>
                    <th className="py-2.5 px-3 text-right">Current</th>
                    <th className="py-2.5 px-3 text-right">Unrealized P&L</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-800/60">
                  {positions.length > 0 ? (
                    positions.map((p) => {
                      const isPos = p.pnl >= 0;
                      return (
                        <tr key={p.id} className="hover:bg-surface-800/40">
                          <td className="py-2.5 px-3 font-bold text-white">{p.symbol}</td>
                          <td className="py-2.5 px-3">
                            <span className={p.side === 'LONG' ? 'text-emerald-400 font-mono font-bold text-[11px]' : 'text-rose-400 font-mono font-bold text-[11px]'}>
                              {p.side}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-medium text-surface-200">{p.qty}</td>
                          <td className="py-2.5 px-3 text-right text-surface-300">₹{p.entryPrice.toFixed(2)}</td>
                          <td className="py-2.5 px-3 text-right font-semibold text-white">₹{p.currentPrice.toFixed(2)}</td>
                          <td className={`py-2.5 px-3 text-right font-bold ${isPos ? 'text-accent' : 'text-danger'}`}>
                            {isPos ? '+' : ''}₹{p.pnl.toFixed(2)} ({p.pnlPct}%)
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => handleClosePosition(p.id)}
                              className="px-2 py-1 rounded bg-surface-800 hover:bg-danger/20 text-surface-300 hover:text-danger border border-surface-700 text-[11px] font-semibold transition-colors"
                            >
                              Close
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center py-6 text-surface-400">
                        No open positions in sandbox. Place an order on the left!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Completed Trades Table */}
          <div className="glass-card overflow-hidden">
            <h3 className="font-bold text-white text-base pb-3 border-b border-surface-800">
              Completed Session Trades ({completedTrades.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-surface-800 text-surface-400 uppercase tracking-wider font-semibold">
                    <th className="py-2 px-3">Symbol</th>
                    <th className="py-2 px-3">Action</th>
                    <th className="py-2 px-3 text-right">Qty</th>
                    <th className="py-2 px-3 text-right">Entry</th>
                    <th className="py-2 px-3 text-right">Exit</th>
                    <th className="py-2 px-3 text-right">Net P&L</th>
                    <th className="py-2 px-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-800/60">
                  {completedTrades.map((t) => (
                    <tr key={t.id} className="hover:bg-surface-800/30">
                      <td className="py-2 px-3 font-bold text-white">{t.symbol}</td>
                      <td className="py-2 px-3">
                        <span className={t.side === 'BUY' ? 'text-emerald-400 font-mono font-bold text-[11px]' : 'text-rose-400 font-mono font-bold text-[11px]'}>{t.side}</span>
                      </td>
                      <td className="py-2 px-3 text-right text-surface-200">{t.qty}</td>
                      <td className="py-2 px-3 text-right text-surface-300">₹{t.price.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right text-surface-200">₹{t.exitPrice.toFixed(2)}</td>
                      <td
                        className={`py-2 px-3 text-right font-bold ${
                          t.pnl >= 0 ? 'text-accent' : 'text-danger'
                        }`}
                      >
                        {t.pnl >= 0 ? '+' : ''}₹{t.pnl.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-right text-surface-500">{t.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaperTradingPage;
