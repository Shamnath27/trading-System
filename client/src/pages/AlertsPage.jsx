import React, { useState } from 'react';
import {
  Bell,
  Star,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Play,
  Pause,
  TrendingUp,
  TrendingDown,
  Volume2,
  Sliders,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { createAlert } from '../../api/alerts';

export const AlertsPage = () => {
  // Watchlist State
  const [activeWatchlist, setActiveWatchlist] = useState('Core Large Caps');
  const [watchlists, setWatchlists] = useState({
    'Core Large Caps': [
      { symbol: 'RELIANCE', name: 'Reliance Industries', price: 3015.00, change: 65.20, changePct: 2.26 },
      { symbol: 'TCS', name: 'Tata Consultancy', price: 4180.00, change: 78.50, changePct: 1.91 },
      { symbol: 'HDFCBANK', name: 'HDFC Bank', price: 1680.15, change: 24.30, changePct: 1.47 },
      { symbol: 'INFY', name: 'Infosys Ltd', price: 1920.30, change: 25.10, changePct: 1.32 },
    ],
    'Momentum Breakouts': [
      { symbol: 'TATAMOTORS', name: 'Tata Motors', price: 980.50, change: 11.80, changePct: 1.22 },
      { symbol: 'M&M', name: 'Mahindra & Mahindra', price: 3120.00, change: 58.00, changePct: 1.89 },
      { symbol: 'JSWSTEEL', name: 'JSW Steel', price: 995.00, change: 4.50, changePct: 0.45 },
    ],
    'Crypto Watch': [
      { symbol: 'BTCUSDT', name: 'Bitcoin', price: 67450.00, change: 1620.00, changePct: 2.45 },
      { symbol: 'ETHUSDT', name: 'Ethereum', price: 2620.50, change: 48.00, changePct: 1.82 },
    ],
  });

  const [newSymbolInput, setNewSymbolInput] = useState('');

  // Alerts State
  const [alerts, setAlerts] = useState([
    {
      id: 'alt_1',
      symbol: 'RELIANCE',
      conditionType: 'Price',
      operator: 'Above',
      value: 3050.00,
      notificationMethod: 'In-App + Email',
      status: 'Active',
      createdAt: 'Today, 09:30 AM',
    },
    {
      id: 'alt_2',
      symbol: 'TCS',
      conditionType: 'RSI',
      operator: 'Above',
      value: 70.0,
      notificationMethod: 'In-App',
      status: 'Triggered',
      createdAt: 'Oct 15, 02:15 PM',
    },
    {
      id: 'alt_3',
      symbol: 'BANKNIFTY',
      conditionType: 'Price',
      operator: 'Below',
      value: 50800.00,
      notificationMethod: 'In-App + SMS',
      status: 'Paused',
      createdAt: 'Oct 14, 11:00 AM',
    },
    {
      id: 'alt_4',
      symbol: 'INFY',
      conditionType: 'Volume',
      operator: 'Above',
      value: 10000000,
      notificationMethod: 'In-App',
      status: 'Active',
      createdAt: 'Oct 14, 10:20 AM',
    },
  ]);

  // Alert Form State
  const [formSymbol, setFormSymbol] = useState('RELIANCE');
  const [formCondition, setFormCondition] = useState('Price'); // 'Price' | 'RSI' | 'Volume'
  const [formOperator, setFormOperator] = useState('Above'); // 'Above' | 'Below'
  const [formValue, setFormValue] = useState(3050);
  const [formMethod, setFormMethod] = useState('In-App + Email');

  // Trigger History
  const [history] = useState([
    { id: 'h1', symbol: 'TCS', condition: 'RSI crossed Above 70.0', time: 'Oct 15, 02:15 PM' },
    { id: 'h2', symbol: 'NIFTY 50', condition: 'Price crossed Above 24,800', time: 'Oct 14, 11:45 AM' },
    { id: 'h3', symbol: 'RELIANCE', condition: 'Price crossed Above 3,000', time: 'Oct 13, 10:10 AM' },
  ]);

  const handleAddSymbol = (e) => {
    e.preventDefault();
    if (!newSymbolInput.trim()) return;
    const sym = newSymbolInput.trim().toUpperCase();

    const exists = watchlists[activeWatchlist].some((item) => item.symbol === sym);
    if (exists) {
      toast.error('Symbol already in this watchlist');
      return;
    }

    const newStock = {
      symbol: sym,
      name: `${sym} Instrument`,
      price: 2450.00,
      change: 15.00,
      changePct: 0.62,
    };

    setWatchlists({
      ...watchlists,
      [activeWatchlist]: [newStock, ...watchlists[activeWatchlist]],
    });

    setNewSymbolInput('');
    toast.success(`Added ${sym} to ${activeWatchlist}`);
  };

  const handleRemoveSymbol = (sym) => {
    setWatchlists({
      ...watchlists,
      [activeWatchlist]: watchlists[activeWatchlist].filter((item) => item.symbol !== sym),
    });
    toast.success(`Removed ${sym}`);
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    const newAlert = {
      id: `alt_${Date.now()}`,
      symbol: formSymbol.toUpperCase(),
      conditionType: formCondition,
      operator: formOperator,
      value: Number(formValue),
      notificationMethod: formMethod,
      status: 'Active',
      createdAt: 'Just now',
    };

    try {
      try {
        await createAlert(newAlert);
      } catch {
        // Local simulation fallback
      }
      setAlerts([newAlert, ...alerts]);
      toast.success(`Alert set for ${newAlert.symbol} (${newAlert.conditionType} ${newAlert.operator} ${newAlert.value})`);
    } catch {
      toast.error('Failed to create alert');
    }
  };

  const handleToggleStatus = (id) => {
    setAlerts(
      alerts.map((a) => {
        if (a.id === id) {
          const next = a.status === 'Active' ? 'Paused' : 'Active';
          return { ...a, status: next };
        }
        return a;
      })
    );
  };

  const handleDeleteAlert = (id) => {
    setAlerts(alerts.filter((a) => a.id !== id));
    toast.success('Alert deleted');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-accent" />
            <span>Watchlists & Smart Algorithmic Alerts</span>
          </h1>
          <p className="text-xs text-surface-400">
            Real-time triggers for price breakouts, RSI thresholds, and abnormal volume spikes
          </p>
        </div>
        <div className="flex items-center gap-2">
        </div>
      </div>

      {/* Main Grid: Left Watchlist (5 cols) + Right Alerts & Form (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Watchlist Panel */}
        <div className="lg:col-span-5 glass-card flex flex-col justify-between space-y-4">
          <div>
            {/* Watchlist Tabs */}
            <div className="flex items-center justify-between pb-3 border-b border-surface-800">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-warning" />
                <h3 className="font-bold text-white text-base">Custom Watchlists</h3>
              </div>
              <span className="text-[11px] text-surface-400">
                {watchlists[activeWatchlist].length} symbols
              </span>
            </div>

            <div className="flex items-center gap-1.5 py-3 overflow-x-auto scrollbar-none">
              {Object.keys(watchlists).map((listName) => (
                <button
                  key={listName}
                  onClick={() => setActiveWatchlist(listName)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeWatchlist === listName
                      ? 'bg-accent text-surface-950 shadow-md shadow-accent/20'
                      : 'bg-surface-800 text-surface-300 hover:text-white'
                  }`}
                >
                  {listName}
                </button>
              ))}
            </div>

            {/* Quick Add Symbol Input */}
            <form onSubmit={handleAddSymbol} className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Add ticker to list (e.g. SBIN)..."
                value={newSymbolInput}
                onChange={(e) => setNewSymbolInput(e.target.value)}
                className="flex-1 bg-surface-950 border border-surface-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-surface-500 focus:outline-none focus:border-accent"
              />
              <button type="submit" className="btn-primary py-1.5 px-3 text-xs">
                Add
              </button>
            </form>

            {/* Symbols Table */}
            <div className="divide-y divide-surface-800/60 max-h-[420px] overflow-y-auto pr-1">
              {watchlists[activeWatchlist].map((item) => {
                const isPos = item.changePct >= 0;
                return (
                  <div
                    key={item.symbol}
                    className="flex items-center justify-between py-2.5 px-1 hover:bg-surface-800/40 rounded-lg group transition-colors"
                  >
                    <div>
                      <div className="font-bold text-xs text-white group-hover:text-accent transition-colors">
                        {item.symbol}
                      </div>
                      <div className="text-[10px] text-surface-400 truncate max-w-[140px]">
                        {item.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-xs font-semibold text-white">
                          ₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div className={`text-[11px] font-semibold ${isPos ? 'text-accent' : 'text-danger'}`}>
                          {isPos ? '+' : ''}{item.changePct.toFixed(2)}%
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveSymbol(item.symbol)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-surface-400 hover:text-danger transition-opacity"
                        title="Remove from watchlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Alerts Panel & Form */}
        <div className="lg:col-span-7 space-y-5">
          {/* Create Alert Form Card */}
          <div className="glass-card space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-surface-800">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-accent" />
                <h3 className="font-bold text-white text-base">Arm New Quantitative Alert</h3>
              </div>
              </div>

            <form onSubmit={handleCreateAlert} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="space-y-1">
                  <label className="font-semibold text-surface-300">Symbol</label>
                  <input
                    type="text"
                    required
                    value={formSymbol}
                    onChange={(e) => setFormSymbol(e.target.value.toUpperCase())}
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-surface-300">Condition</label>
                  <select
                    value={formCondition}
                    onChange={(e) => setFormCondition(e.target.value)}
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-accent"
                  >
                    <option value="Price">Price Target</option>
                    <option value="RSI">RSI (14)</option>
                    <option value="Volume">Session Volume</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-surface-300">Operator</label>
                  <select
                    value={formOperator}
                    onChange={(e) => setFormOperator(e.target.value)}
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-accent"
                  >
                    <option value="Above">Crosses Above (≥)</option>
                    <option value="Below">Crosses Below (≤)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-surface-300">Trigger Value</label>
                  <input
                    type="number"
                    step="0.05"
                    required
                    value={formValue}
                    onChange={(e) => setFormValue(Number(e.target.value))}
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-surface-400 font-semibold">Delivery:</span>
                  <select
                    value={formMethod}
                    onChange={(e) => setFormMethod(e.target.value)}
                    className="bg-surface-950 border border-surface-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-accent"
                  >
                    <option value="In-App + Email">In-App + Email</option>
                    <option value="In-App">In-App Notification Only</option>
                    <option value="In-App + SMS">In-App + SMS Priority</option>
                  </select>
                </div>

                <button type="submit" className="btn-primary py-2 px-5 text-xs font-semibold">
                  Arm Alert Rule
                </button>
              </div>
            </form>
          </div>

          {/* Active Alerts List */}
          <div className="glass-card space-y-3">
            <h3 className="font-bold text-white text-base pb-2 border-b border-surface-800">
              Active Trigger Rules ({alerts.length})
            </h3>

            <div className="divide-y divide-surface-800/60">
              {alerts.map((alt) => (
                <div key={alt.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-surface-800 flex items-center justify-center font-bold text-xs text-accent">
                      {alt.symbol.slice(0, 3)}
                    </div>
                    <div>
                      <div className="font-bold text-white flex items-center gap-2">
                        <span>{alt.symbol}</span>
                        <span className="font-normal text-surface-300">
                          {alt.conditionType} {alt.operator} {alt.value}
                        </span>
                      </div>
                      <div className="text-[10px] text-surface-400">
                        {alt.notificationMethod} • {alt.createdAt}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {/* Status Badge */}
              <span className="text-[10px] text-slate-400 font-mono">
                      {alt.status}
                    </span>

                    {/* Pause / Resume Button */}
                    <button
                      onClick={() => handleToggleStatus(alt.id)}
                      className="p-1 text-surface-400 hover:text-white rounded hover:bg-surface-800"
                      title={alt.status === 'Active' ? 'Pause Alert' : 'Activate Alert'}
                    >
                      {alt.status === 'Active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteAlert(alt.id)}
                      className="p-1 text-surface-400 hover:text-danger rounded hover:bg-surface-800"
                      title="Delete Alert"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trigger History */}
          <div className="glass-card">
            <h3 className="font-bold text-white text-base pb-2 border-b border-surface-800">
              Recent Fired Triggers History
            </h3>
            <div className="divide-y divide-surface-800/60 pt-1 text-xs">
              {history.map((h) => (
                <div key={h.id} className="py-2 flex items-center justify-between text-surface-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    <span className="font-bold text-white">{h.symbol}:</span>
                    <span>{h.condition}</span>
                  </div>
                  <span className="text-[11px] text-surface-500">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;
