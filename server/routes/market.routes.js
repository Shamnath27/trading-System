const express = require('express');
const router = express.Router();

const { authenticate } = require('../middleware/auth');
const marketDataService = require('../services/marketData/marketDataService');
const alphaVantageAdapter = require('../services/marketData/alphaVantageAdapter');
const coinGeckoAdapter = require('../services/marketData/coinGeckoAdapter');
const Watchlist = require('../models/Watchlist');

// All market routes are authenticated
router.use(authenticate);

/**
 * @route   GET /api/v1/market/quote/:symbol
 * @desc    Get quote for symbol (stock or crypto)
 * @query   type=stock|crypto
 */
router.get('/quote/:symbol', async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const { type } = req.query;

    const quote = await marketDataService.getQuote(symbol, type);
    if (!quote) {
      return res.status(404).json({
        success: false,
        message: `Quote for symbol ${symbol} not found`
      });
    }

    res.json({
      success: true,
      data: quote
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/market/candles/:symbol
 * @desc    Get candlestick OHLCV data
 * @query   interval=1day|1hour|5min&outputsize=compact|full&type=stock|crypto
 */
router.get('/candles/:symbol', async (req, res, next) => {
  try {
    const { symbol } = req.params;
    let { interval = '1d', outputsize = 'compact', type = 'stock' } = req.query;

    // Normalize interval format
    if (interval === '1day') interval = '1d';
    if (interval === '1hour') interval = '1h';
    if (interval === '5min') interval = '5m';

    const candles = await marketDataService.getCandles(symbol, interval, type);

    res.json({
      success: true,
      symbol: symbol.toUpperCase(),
      interval,
      data: candles
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/market/search
 * @desc    Search stocks and crypto instruments
 * @query   q=query
 */
router.get('/search', async (req, res, next) => {
  try {
    const query = req.query.q || '';
    const results = await marketDataService.searchInstruments(query);

    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/market/overview
 * @desc    Market overview (NIFTY50, SENSEX, BTC, ETH, INDIA_VIX, top crypto)
 */
router.get('/overview', async (req, res, next) => {
  try {
    const overview = await marketDataService.getMarketOverview();
    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/market/gainers-losers
 * @desc    Top gainers and losers
 */
router.get('/gainers-losers', async (req, res, next) => {
  try {
    const movers = await alphaVantageAdapter.getTopGainersLosers();
    res.json({
      success: true,
      data: movers
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/market/indices
 * @desc    All 6 NSE/BSE indices with current values
 */
router.get('/indices', async (req, res, next) => {
  try {
    const indices = await marketDataService.getIndices();
    res.json({
      success: true,
      data: indices
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/market/crypto/overview
 * @desc    Top crypto with sparklines
 */
router.get('/crypto/overview', async (req, res, next) => {
  try {
    const cryptos = await coinGeckoAdapter.getCoinList();
    res.json({
      success: true,
      count: cryptos.length,
      data: cryptos
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/market/watchlist
 * @desc    Get user's watchlist symbols with current live quotes
 */
router.get('/watchlist', async (req, res, next) => {
  try {
    let watchlist = await Watchlist.findOne({ owner: req.user._id, isDefault: true });
    if (!watchlist) {
      watchlist = await Watchlist.findOne({ owner: req.user._id });
    }

    if (!watchlist || !watchlist.symbols || watchlist.symbols.length === 0) {
      return res.json({
        success: true,
        watchlistName: watchlist?.name || 'Default Watchlist',
        data: []
      });
    }

    const quotes = await Promise.all(
      watchlist.symbols.map(async (sym) => {
        try {
          const q = await marketDataService.getQuote(sym);
          return q;
        } catch (e) {
          return { symbol: sym, price: 0, change: 0, changePercent: 0 };
        }
      })
    );

    res.json({
      success: true,
      watchlistId: watchlist._id,
      watchlistName: watchlist.name,
      count: quotes.length,
      data: quotes.filter(Boolean)
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/market/watchlist
 * @desc    Add symbol to user's watchlist { symbol, name, exchange, assetType }
 */
router.post('/watchlist', async (req, res, next) => {
  try {
    const { symbol } = req.body;
    if (!symbol) {
      return res.status(400).json({
        success: false,
        message: 'Symbol is required'
      });
    }

    const cleanSymbol = symbol.trim().toUpperCase();

    let watchlist = await Watchlist.findOne({ owner: req.user._id, isDefault: true });
    if (!watchlist) {
      watchlist = await Watchlist.findOne({ owner: req.user._id });
    }

    if (!watchlist) {
      watchlist = new Watchlist({
        owner: req.user._id,
        name: 'My Watchlist',
        symbols: [cleanSymbol],
        isDefault: true
      });
    } else {
      if (!watchlist.symbols.includes(cleanSymbol)) {
        watchlist.symbols.push(cleanSymbol);
      }
    }

    await watchlist.save();

    const quote = await marketDataService.getQuote(cleanSymbol);

    res.status(201).json({
      success: true,
      message: `${cleanSymbol} added to watchlist`,
      data: quote,
      watchlist: watchlist.symbols
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/market/watchlist/:symbol
 * @desc    Remove symbol from watchlist
 */
router.delete('/watchlist/:symbol', async (req, res, next) => {
  try {
    const cleanSymbol = req.params.symbol.trim().toUpperCase();

    const watchlist = await Watchlist.findOne({ owner: req.user._id });
    if (!watchlist) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found'
      });
    }

    watchlist.symbols = watchlist.symbols.filter((s) => s.toUpperCase() !== cleanSymbol);
    await watchlist.save();

    res.json({
      success: true,
      message: `${cleanSymbol} removed from watchlist`,
      watchlist: watchlist.symbols
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
