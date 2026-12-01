# AITAMS — AI Trading Assistant Management System

> **Final-Year Project** | MERN Stack + Python AI | by **M. Shamnath**

[![Node](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18+-blue)](https://react.dev)
[![Python](https://img.shields.io/badge/Python-3.10+-yellow)](https://python.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-7+-success)](https://mongodb.com)

---

## Project Overview

AITAMS is a full-stack web application combining live Indian & global market data, AI-powered analysis, interactive trading dashboards, paper-trading simulation, portfolio performance tracking, risk management, and a beginner-friendly AI assistant.

**Instrument Coverage:**
- 6 Core Indices: NIFTY 50, BANK NIFTY, FINNIFTY, MIDCPNIFTY, SENSEX, INDIA VIX
- 34 Large-Cap NSE Equities across Banking, IT, Energy, Auto, Metals, Infra, FMCG, Pharma
- Top 20 Cryptocurrencies via CoinGecko

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Charts | TradingView Lightweight Charts + Recharts |
| State | Zustand |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh) + Argon2 |
| Real-time | Socket.IO |
| AI Service | Python + FastAPI |
| Indicators | pandas + NumPy |
| LLM | Google Gemini 1.5 Pro / OpenAI GPT-4o |
| Market Data | Alpha Vantage + CoinGecko |

---

## Quick Start

### Prerequisites
- Node.js 20+
- Python 3.10+
- MongoDB (local or Atlas)
- API keys (see Configuration)

### 1. Clone and Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

```bash
# Server configuration
cp .env.example server/.env
# Edit server/.env and add:
# - MONGODB_URI
# - JWT_ACCESS_SECRET (any long random string)
# - JWT_REFRESH_SECRET (any long random string)
# - ALPHA_VANTAGE_API_KEY (get free at alphavantage.co)
# - GEMINI_API_KEY (get at makersuite.google.com)

# AI Service configuration
# Edit ai-service/.env and add:
# - GEMINI_API_KEY
```

**Get Free API Keys:**
- **Alpha Vantage** (market data): https://www.alphavantage.co/support/#api-key
- **Gemini AI**: https://makersuite.google.com/app/apikey
- **NewsAPI**: https://newsapi.org/register (optional)

### 3. Setup Python AI Service

```bash
cd ai-service
python -m venv venv

# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

### 4. Start MongoDB

```bash
# If using local MongoDB:
mongod

# Or use MongoDB Atlas (update MONGODB_URI in server/.env)
```

### 5. Run the Application

**Terminal 1 — Express Server:**
```bash
cd server
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 — React Client:**
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

**Terminal 3 — Python AI Service:**
```bash
cd ai-service
# Activate venv first (see Step 3)
uvicorn main:app --reload --port 8000
# Runs on http://localhost:8000
```

### 6. Open the App
Navigate to **http://localhost:5173**

Register a new account or use the demo flow.

---

## Project Structure

```
AITAMS/
├── client/                    # React + Vite frontend
│   └── src/
│       ├── api/               # Axios API clients
│       ├── components/        # Reusable UI components
│       ├── hooks/             # Custom React hooks
│       ├── pages/             # All page components
│       └── store/             # Zustand state stores
│
├── server/                    # Node.js + Express backend
│   ├── config/                # Database connection
│   ├── middleware/            # Auth, validation, errors
│   ├── models/                # Mongoose schemas (13 collections)
│   ├── routes/                # API route handlers
│   ├── services/              # Market data, WebSocket, portfolio
│   └── utils/                 # Cache, logger, symbol map
│
└── ai-service/                # Python FastAPI AI engine
    ├── routers/               # API endpoints
    ├── services/              # Indicators, LLM, performance
    └── models/                # Pydantic schemas
```

---

## Features

### ✅ Live Market Dashboard
Real-time market quotes, watchlists, top gainers/losers, index overview, volume and percentage changes.

### ✅ Portfolio & Paper Trading
Simulated buy/sell orders, P&L tracking, asset allocation, trade history, portfolio benchmarking.

### ✅ AI Market Analysis
RSI, MACD, EMA, Bollinger Bands, ATR, Support/Resistance — calculated from real price data, explained by AI.

### ✅ AI Trading Assistant
Natural language Q&A, market explanations, daily brief, educational content, quiz generation.

### ✅ Risk Management
Position size calculator, risk-to-reward ratio, INDIA VIX context, portfolio risk metrics.

### ✅ Trading Journal
Trade notes, emotion tagging, pattern analysis, calendar view.

### ✅ Security
Argon2 password hashing, JWT rotation, HTTP-only cookies, rate limiting, input validation, audit logs.

---

## API Documentation

FastAPI auto-generates interactive API docs at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## Important Disclaimer

> This platform is for **educational purposes, market analysis, and simulated paper trading only**. Market data may be delayed, incomplete, or inaccurate. AI-generated explanations and indicators may be wrong and must not be treated as guaranteed predictions, personalized investment advice, or instructions to buy or sell. All investments involve risk, including possible loss of capital. Verify information with authoritative sources and make independent decisions.

---

## Development Timeline

| Week | Milestone |
|------|-----------|
| 1 | Planning, setup, scaffolding |
| 2-3 | Authentication + dashboard shell |
| 4-5 | Market data + charting |
| 6-7 | Analysis engine + portfolio |
| 8-9 | AI assistant + news |
| 10-12 | Security, testing, deployment |

---

## Founder

**M. Shamnath** — Final-Year Student  
*AI Trading Assistant Management System*

Project mission: Make market information easier to understand through transparent analysis, responsible AI assistance, and practical risk-management tools.

---

*Built with ❤️ using MERN Stack + Python AI*
