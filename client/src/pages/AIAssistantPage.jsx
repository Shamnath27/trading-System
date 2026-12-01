import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  User,
  Send,
  Trash2,
  Sparkles,
  Paperclip,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Clock,
  ChevronRight,
  TrendingUp,
  ShieldAlert,
} from 'lucide-react';
import { sendChat } from '../../api/ai';
import Disclaimer from '../../components/shared/Disclaimer';

export const AIAssistantPage = () => {
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'ai',
      text: "Greetings Trader! I am **ATMS Copilot**, your AI-powered market analysis and learning assistant. I understand NSE/BSE indices, technical indicators (RSI, MACD, Bollinger Bands), risk management, and trading concepts. Ask me anything about the markets!",
      timestamp: '09:15 AM',
      evidence: ['NSE Live Tick Feed', 'NIFTY 50 Technical Model', 'RBI Policy Note'],
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeSession, setActiveSession] = useState('session_1');
  const [currentContextSymbol, setCurrentContextSymbol] = useState('NIFTY 50');

  const messagesEndRef = useRef(null);

  const sessions = [
    { id: 'session_1', title: 'Market Sentiment & NIFTY', time: 'Today, 09:15 AM' },
    { id: 'session_2', title: 'Breakout Sizing on RELIANCE', time: 'Yesterday' },
    { id: 'session_3', title: 'RSI & Divergence Strategies', time: 'Oct 14' },
    { id: 'session_4', title: 'Hedging with Bank Nifty Puts', time: 'Oct 12' },
  ];

  const quickPrompts = [
    'Explain NIFTY today',
    'What is RSI?',
    'Explain MACD',
    'Quiz me on candlesticks',
    'Daily market brief',
    'Position sizing help',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Build full conversation history for context
    const history = messages.map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));

    try {
      let aiResponseText = '';
      let evidenceList = ['ATMS AI Engine', 'NSE Market Data'];

      try {
        const res = await sendChat(query, activeSession, {
          symbols: [currentContextSymbol],
          history,
        });
        aiResponseText = res?.data?.reply || res?.reply || '';
        if (res?.data?.sources?.length) evidenceList = res.data.sources;
        if (!aiResponseText) throw new Error('empty response');
      } catch (err) {
        // Smart keyword-matched offline fallback
        await new Promise((resolve) => setTimeout(resolve, 600));
        const q = query.toLowerCase();

        if (q.includes('nifty') || q.includes('sensex') || q.includes('index') || q.includes('market')) {
          aiResponseText =
            `**Indian Market Overview 📊**\n\nNIFTY 50 and SENSEX are India's primary benchmark indices traded on NSE and BSE respectively.\n\n**You asked:** "${query}"\n\n**Key levels (illustrative):**\n- NIFTY 50 → Support: ~24,500 | Resistance: ~25,000\n- SENSEX → Support: ~80,000 | Resistance: ~82,000\n\n**Note:** Real-time data requires the server and Gemini API key to be configured. Start the Express server on port 5000 for live quotes.\n\n⚠️ *Educational only — not investment advice.*`;
          evidenceList = ['NSE Index Data', 'BSE Index Feed'];
        } else if (q.includes('rsi')) {
          aiResponseText =
            `**RSI (Relative Strength Index) 📐**\n\nA momentum oscillator ranging from 0 to 100, measuring the speed and magnitude of recent price changes.\n\n**Formula:** RSI = 100 − [100 / (1 + RS)]\nwhere RS = Average Gain / Average Loss over 14 periods\n\n**Key zones:**\n- **Above 70** → Overbought (potential reversal down)\n- **Below 30** → Oversold (potential reversal up)\n- **50 line** → Trend confirmation\n\n**Pro tip:** Divergence between price and RSI is often a stronger signal than the threshold alone — when price makes a new high but RSI doesn't, momentum is weakening.`;
          evidenceList = ['J. Welles Wilder — RSI Standard', '14-Period Formula'];
        } else if (q.includes('macd')) {
          aiResponseText =
            `**MACD (Moving Average Convergence Divergence) 📈**\n\nTrend-following momentum indicator combining two EMAs.\n\n**Components:**\n- MACD Line = 12-EMA − 26-EMA\n- Signal Line = 9-EMA of MACD\n- Histogram = MACD − Signal\n\n**Trading signals:**\n- 🟢 Bullish crossover: MACD crosses above Signal line\n- 🔴 Bearish crossover: MACD crosses below Signal line\n- Histogram expanding = strengthening momentum\n- Zero-line cross = trend change confirmation`;
          evidenceList = ['Gerald Appel — MACD Origin', 'Exponential Moving Averages'];
        } else if (q.includes('bollinger') || q.includes('band')) {
          aiResponseText =
            `**Bollinger Bands — Volatility Envelope 📉**\n\n**Components:**\n- Middle Band = 20-period SMA\n- Upper Band = SMA + 2×Standard Deviation\n- Lower Band = SMA − 2×Standard Deviation\n\n**Key signals:**\n- Price touching upper band → Relatively overbought\n- Price touching lower band → Relatively oversold\n- **Band squeeze** (narrow bands) → Volatility expansion approaching\n- Band expansion → Strong trending move in progress\n\n**Best combined with:** RSI for confirmation of overbought/oversold signals.`;
          evidenceList = ['John Bollinger — Bollinger on Bollinger Bands'];
        } else if (q.includes('brief') || q.includes('today') || q.includes('morning')) {
          aiResponseText =
            `**Daily Market Brief 🌅**\n\nTo generate a live AI-powered daily brief with real NSE/BSE data:\n\n1. ✅ Start the Express server: \`cd server && npm run dev\`\n2. ✅ Start the Python AI service: \`uvicorn main:app --reload --port 8000\`\n3. ✅ Add your Gemini API key to \`server/.env\` and \`ai-service/.env\`\n\nThe brief will include: NIFTY/SENSEX levels, sector rotation, top movers, FII/DII flows, India VIX, and key events for the day.\n\n*Currently showing educational mode — connect the backend for live data.*`;
          evidenceList = ['ATMS Market Engine', 'NSE Data Feed'];
        } else if (q.includes('quiz') || q.includes('test') || q.includes('candlestick')) {
          const quizQuestions = [
            `**Candlestick Quiz 🕯️**\n\nA stock opens near its low, rallies strongly all day, and closes near its high — forming a large bullish body with tiny wicks.\n\n**What pattern is this?**\n1. 📊 Bullish Marubozu — full buyer dominance\n2. 📈 Spinning Top — market indecision\n3. ⬛ Doji — supply/demand equilibrium\n4. 🔨 Hammer — potential reversal\n\nReply with your answer (1/2/3/4)!`,
            `**Pattern Quiz 🎯**\n\nAfter an uptrend, a candle forms with a small real body near the bottom of the day's range, with a very long upper shadow (wick) at least 2x the body size.\n\n**What is this called?**\n1. Hammer (Bullish)\n2. Shooting Star (Bearish reversal)\n3. Doji (Neutral)\n4. Bullish Engulfing\n\nThis is a classic reversal signal — guess it!`,
          ];
          aiResponseText = quizQuestions[Math.floor(Math.random() * quizQuestions.length)];
          evidenceList = ['Steve Nison — Japanese Candlestick Charting'];
        } else if (q.includes('position') || q.includes('sizing') || q.includes('risk')) {
          aiResponseText =
            `**Position Sizing Formula 📐**\n\n\`Position Size = (Account × Risk%) ÷ (Entry − Stop Loss)\`\n\n**Example:**\n- Account: ₹5,00,000\n- Risk per trade: 1% = ₹5,000\n- Entry: ₹2,000 | Stop Loss: ₹1,950\n- Risk per share: ₹50\n- **Position Size: ₹5,000 ÷ ₹50 = 100 shares**\n- Position Value: 100 × ₹2,000 = **₹2,00,000**\n\n**Rule:** Never risk more than 1–2% of capital on a single trade. Use the **Risk Management** page in ATMS for the built-in calculator.`;
          evidenceList = ['Van Tharp — Position Sizing', 'ATMS Risk Calculator'];
        } else if (q.includes('ema') || q.includes('sma') || q.includes('moving average')) {
          aiResponseText =
            `**Moving Averages Explained 📊**\n\n**SMA (Simple Moving Average):**\nEqual weight to all periods. Slower to react.\n- 20 SMA → Short-term trend\n- 50 SMA → Medium-term trend\n- 200 SMA → Long-term trend\n\n**EMA (Exponential Moving Average):**\nMore weight to recent prices. Faster reaction.\n- 12 EMA & 26 EMA → Used in MACD\n- 9 EMA → Signal line reference\n\n**Golden Cross:** 50 EMA crosses above 200 EMA → Long-term bullish signal\n**Death Cross:** 50 EMA crosses below 200 EMA → Long-term bearish signal`;
          evidenceList = ['Technical Analysis Fundamentals'];
        } else {
          aiResponseText =
            `**ATMS Copilot Response 🤖**\n\n**You asked:** "${query}"\n\nThis is a great topic! Here's what I can help with:\n\n📊 **Market Analysis** → Go to the Analysis page for RSI, MACD, Bollinger Bands on any NSE stock\n📰 **Market News** → Check the News page for live headlines with AI sentiment\n⚖️ **Risk Management** → Use the Risk page for position sizing and R:R calculations\n📓 **Trading Journal** → Track your trades and spot behavioral patterns\n\n*For live AI-powered responses to any question, ensure your Gemini API key is set in both .env files and the Python service is running on port 8000.*\n\n⚠️ *Educational only — not investment advice.*`;
          evidenceList = ['ATMS Knowledge Base', 'Educational Resources'];
        }
      }

      const aiMsg = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        evidence: evidenceList,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'm_init',
        sender: 'ai',
        text: 'Session reset. Ready for your next query or technical question.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] gap-5 overflow-hidden">
      {/* Session History Sidebar (hidden on mobile, visible lg) */}
      <div className="hidden lg:flex flex-col w-64 glass-card p-3 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-surface-800">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">Chat Sessions</span>
          </div>
          <button
            onClick={handleClearHistory}
            className="p-1 text-surface-400 hover:text-danger rounded hover:bg-surface-800 transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5">
          {sessions.map((sess) => (
            <button
              key={sess.id}
              onClick={() => setActiveSession(sess.id)}
              className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors ${
                activeSession === sess.id
                  ? 'bg-accent/15 text-accent border border-accent/30 font-semibold'
                  : 'text-surface-300 hover:bg-surface-800/60 hover:text-white'
              }`}
            >
              <div className="truncate">{sess.title}</div>
              <div className="text-[10px] text-surface-500 mt-0.5">{sess.time}</div>
            </button>
          ))}
        </div>

        {/* Current Active Context indicator */}
        <div className="p-2.5 rounded-lg bg-surface-950/80 border border-surface-800 text-xs">
          <span className="text-[10px] font-semibold text-surface-400 uppercase tracking-wider block">
            Context Attached:
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="font-bold text-white">{currentContextSymbol}</span>
            <span className="text-[10px] text-emerald-400 font-mono">Active</span>
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col glass-card p-4 relative overflow-hidden">
        {/* Header with Context & Symbol Indicator */}
        <div className="flex items-center justify-between pb-3 border-b border-surface-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent to-primary-500 flex items-center justify-center text-surface-950 shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white">ATMS Reasoning Engine</h2>
                <span className="text-[10px] bg-accent/20 text-accent font-semibold px-2 py-0.5 rounded border border-accent/30">
                  GPT-4o & Gemini Hybrid
                </span>
              </div>
              <p className="text-[11px] text-surface-400">Contextualized for NSE equities, technical indicators & risk rules</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={currentContextSymbol}
              onChange={(e) => setCurrentContextSymbol(e.target.value)}
              className="bg-surface-950/80 border border-surface-800 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-accent"
            >
              <option value="NIFTY 50">Context: NIFTY 50</option>
              <option value="BANKNIFTY">Context: BANKNIFTY</option>
              <option value="RELIANCE">Context: RELIANCE</option>
              <option value="TCS">Context: TCS</option>
              <option value="HDFCBANK">Context: HDFCBANK</option>
              <option value="BTCUSDT">Context: BTCUSDT</option>
            </select>
          </div>
        </div>

        {/* Quick Prompt Chips */}
        <div className="flex items-center gap-1.5 py-2.5 overflow-x-auto scrollbar-none border-b border-surface-800/60">
          <span className="text-[11px] text-surface-400 whitespace-nowrap mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-accent" /> Prompts:
          </span>
          {quickPrompts.map((p) => (
            <button
              key={p}
              onClick={() => handleSend(p)}
              className="px-2.5 py-1 rounded-full text-[11px] bg-surface-800/70 hover:bg-surface-700/80 text-surface-300 hover:text-white border border-surface-700/60 whitespace-nowrap transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Scrollable Message List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-lg bg-surface-800 border border-surface-700 flex items-center justify-center text-accent flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-lg ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-accent-dark to-accent text-surface-950 font-medium rounded-tr-none'
                    : 'glass border border-surface-700/70 text-surface-100 rounded-tl-none space-y-2'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Evidence Panel Chips */}
                {msg.evidence && msg.evidence.length > 0 && (
                  <div className="pt-2 border-t border-surface-800/80 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-surface-400 font-semibold">Sources:</span>
                    {msg.evidence.map((ev, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-surface-800 text-surface-300 border border-surface-700"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5 text-accent" />
                        {ev}
                      </span>
                    ))}
                  </div>
                )}

                <div
                  className={`text-[10px] text-right mt-1 ${
                    msg.sender === 'user' ? 'text-surface-950/70 font-semibold' : 'text-surface-500'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-accent text-surface-950 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-1 shadow">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-surface-800 border border-surface-700 flex items-center justify-center text-accent flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="glass px-4 py-3 rounded-2xl rounded-tl-none border border-surface-800 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="text-xs text-surface-400 ml-2">Reasoning across price matrix...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Area */}
        <div className="pt-2 border-t border-surface-800/80 space-y-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-end gap-2"
          >
            <div className="flex-1 bg-surface-950/90 border border-surface-700/80 rounded-xl p-2 focus-within:border-accent transition-all">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask about price action, support levels, risk calculation, or chart setups..."
                className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-surface-500 focus:outline-none resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="btn-primary p-3 rounded-xl shadow-lg shadow-accent/20 flex-shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Persistent Educational Disclaimer */}
          <Disclaimer />
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
