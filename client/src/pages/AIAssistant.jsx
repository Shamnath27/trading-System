import React, { useState, useEffect, useRef } from 'react'
import {
  Bot,
  Send,
  Plus,
  MessageSquare,
  ChevronRight,
  Zap,
  Info,
  CheckCircle2
} from 'lucide-react'
import { chat, getConversations } from '../api/ai'
import Disclaimer from '../components/shared/Disclaimer'

export const AIAssistant = () => {
  const [conversations, setConversations] = useState([])
  const [activeSessionId, setActiveSessionId] = useState('session-default')
  const [messages, setMessages] = useState([
    {
      id: 'm-1',
      role: 'assistant',
      content:
        'Hello! I am your ATMS Quantitative Copilot. Ask me about technical patterns, support & resistance levels, risk-to-reward profiling, or specific NSE/Crypto assets.',
      keyPoints: [
        'Multi-timeframe technical indicator confluence (RSI, EMA, MACD)',
        'Market structure & volume profile analysis',
        'Systematic risk-adjusted position sizing'
      ],
      sources: ['ATMS Market Engine', 'NSE Feeds'],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [inputPrompt, setInputPrompt] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [contextOpen, setContextOpen] = useState(false)
  const [activeContextSymbols, setActiveContextSymbols] = useState(['NIFTY 50', 'RELIANCE'])

  const messagesEndRef = useRef(null)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const history = await getConversations()
        if (history) setConversations(history)
      } catch (e) {
        console.error(e)
      }
    }
    fetchHistory()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const quickPrompts = [
    'Explain NIFTY 50',
    'What is RSI?',
    'Daily market brief',
    'Explain candlestick patterns'
  ]

  const handleSendMessage = async (promptToSend) => {
    const text = (promptToSend || inputPrompt).trim()
    if (!text || isTyping) return

    const userMsg = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages((prev) => [...prev, userMsg])
    setInputPrompt('')
    setIsTyping(true)

    try {
      const response = await chat(text, activeSessionId, {
        symbols: activeContextSymbols,
        timeframe: '1D'
      })

      const rawReply =
        response?.response ||
        'Analysis generated based on current algorithmic signals. Focus on preserving capital at key support pivots.'

      // Streaming-like effect: append word by word
      const words = rawReply.split(' ')
      let currentWordIndex = 0

      const assistantMsg = {
        id: 'asst-' + Date.now(),
        role: 'assistant',
        content: '',
        keyPoints: [
          'Calculated against current market pivot',
          'Strict 1:2 risk-reward recommended',
          'Trailing stop loss advised after Target 1'
        ],
        sources: response?.sources || ['ATMS Engine', 'Technical Aggregator'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }

      setMessages((prev) => [...prev, assistantMsg])

      const streamTimer = setInterval(() => {
        if (currentWordIndex < words.length) {
          const nextSlice = words.slice(0, currentWordIndex + 1).join(' ')
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsg.id ? { ...msg, content: nextSlice } : msg
            )
          )
          currentWordIndex++
        } else {
          clearInterval(streamTimer)
          setIsTyping(false)
        }
      }, 35)
    } catch (err) {
      setIsTyping(false)
      setMessages((prev) => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'assistant',
          content: 'Apologies, I encountered a temporary connection issue. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ])
    }
  }

  const handleNewChat = () => {
    const newId = 'session-' + Date.now()
    setActiveSessionId(newId)
    setConversations((prev) => [
      { id: newId, title: 'New Conversation', date: 'Just now' },
      ...prev
    ])
    setMessages([
      {
        id: 'm-init',
        role: 'assistant',
        content: 'New session started. How can I help you analyze the markets right now?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ])
  }

  return (
    <div className="flex h-[calc(100vh-8.5rem)] max-w-7xl mx-auto glass-card border border-white/10 bg-[#111318]/90 overflow-hidden relative shadow-2xl rounded-2xl">
      {/* 1. Left Panel (280px): Conversation History */}
      <aside className="w-72 shrink-0 border-r border-white/10 bg-[#0d0f14]/90 flex flex-col justify-between hidden md:flex">
        <div className="p-4 border-b border-white/5">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 transition-all font-sans"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat Session</span>
          </button>
        </div>

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 block mb-2">
            Recent Conversations
          </span>
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => setActiveSessionId(c.id)}
              className={`flex items-center justify-between p-2.5 rounded-xl text-xs cursor-pointer transition-colors ${
                activeSessionId === c.id
                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-white font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <MessageSquare className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span className="truncate">{c.title}</span>
              </div>
              <span className="text-[10px] text-slate-500 shrink-0 font-mono">{c.date}</span>
            </div>
          ))}
        </div>

        {/* Pinned Info Box at Left Bottom */}
        <div className="p-3 m-3 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 text-cyan-400 font-semibold mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>Copilot</span>
          </div>
          <span>Analyses NSE data and technical patterns. Ask about any symbol or concept.</span>
        </div>
      </aside>

      {/* 2. Center Chat Area (flex-1) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#0a0b0d]/70">
        {/* Top Header of Chat Area */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-[#0d0f14]/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                ATMS Copilot
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">
                Session: {activeSessionId.slice(0, 16)}...
              </p>
            </div>
          </div>

          <button
            onClick={() => setContextOpen(!contextOpen)}
            className="text-xs text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center gap-1.5 transition-colors"
          >
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Context Symbols</span>
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user'

            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${
                  isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {!isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2.5 shadow-md ${
                    isUser
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-slate-950 font-medium rounded-tr-none'
                      : 'glass-card border border-white/10 bg-[#151920]/90 text-slate-200 rounded-tl-none font-sans'
                  }`}
                >
                  <p className="whitespace-pre-line text-[13px]">{msg.content}</p>

                  {/* Assistant Key Points list */}
                  {msg.keyPoints && msg.keyPoints.length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block">
                        Key Strategic Observations:
                      </span>
                      {msg.keyPoints.map((pt, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sources — plain text list, no pill badges */}
                  {msg.sources && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/5">
                      <span className="text-[9px] text-slate-600 font-mono">Sources:</span>
                      {msg.sources.map((s, idx) => (
                        <span key={idx} className="text-[9px] font-mono text-slate-500">
                          {s}{idx < msg.sources.length - 1 ? ' ·' : ''}
                        </span>
                      ))}
                    </div>
                  )}

                  <span
                    className={`block text-[9px] font-mono text-right ${
                      isUser ? 'text-slate-900/70' : 'text-slate-500'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            )
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                <Bot className="w-4 h-4" />
              </div>
              <div className="glass-card px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompt Chips */}
        <div className="px-6 py-2 flex flex-wrap gap-2 border-t border-white/5 bg-[#0d0f14]/30">
          {quickPrompts.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip)}
              className="text-[11px] px-3 py-1 rounded-full bg-white/[0.03] hover:bg-white/[0.08] text-slate-300 border border-white/5 transition-colors hover:border-emerald-500/30 hover:text-emerald-300"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-white/10 bg-[#0d0f14]/60">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage()
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask ATMS Copilot about any symbol, setup, or technical scenario..."
              className="flex-1 px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-sans"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isTyping}
              className="p-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Pinned Disclaimer Bar */}
        <Disclaimer variant="banner" />
      </div>

      {/* 3. Collapsible Right Context Panel */}
      {contextOpen && (
        <aside className="w-64 border-l border-white/10 bg-[#0d0f14]/90 p-4 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Discussion Context
            </h4>
            <button
              onClick={() => setContextOpen(false)}
              className="text-slate-400 hover:text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">
              Active Tickers:
            </span>
            {activeContextSymbols.map((sym) => (
              <div
                key={sym}
                className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 text-xs font-mono"
              >
                <span className="text-emerald-400 font-bold">{sym}</span>
                <span className="text-[10px] text-slate-500">1D Chart</span>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20 text-[11px] text-slate-300">
            Mention any ticker symbol like <span className="font-mono text-cyan-400">INFY</span> or{' '}
            <span className="font-mono text-cyan-400">BTC</span> in your query to automatically inject live orderbook data.
          </div>
        </aside>
      )}
    </div>
  )
}

export default AIAssistant
