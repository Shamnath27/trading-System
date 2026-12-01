const express = require('express');
const router = express.Router();
const { z } = require('zod');

const Watchlist = require('../models/Watchlist');
const { verifyToken } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const marketDataService = require('../services/marketData/marketDataService');

router.use(verifyToken);

const createWatchlistSchema = z.object({
  name: z.string().min(1, 'Watchlist name is required').trim(),
  symbols: z.array(z.string().trim().toUpperCase()).optional().default([]),
  isDefault: z.boolean().optional().default(false)
});

const updateWatchlistSchema = z.object({
  name: z.string().min(1).trim().optional(),
  symbols: z.array(z.string().trim().toUpperCase()).optional(),
  isDefault: z.boolean().optional()
});

const addSymbolSchema = z.object({
  symbol: z.string().min(1, 'Symbol is required').trim().toUpperCase()
});

/**
 * @route   GET /api/v1/watchlists
 * @desc    Get user's watchlists with current prices for each symbol
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const watchlists = await Watchlist.find({ owner: req.user.userId }).sort({ isDefault: -1, createdAt: -1 });

    const enrichedWatchlists = await Promise.all(
      watchlists.map(async (wl) => {
        const symbolsWithPrices = await Promise.all(
          wl.symbols.map(async (symbol) => {
            try {
              const quote = await marketDataService.getQuote(symbol);
              return {
                symbol,
                name: quote.name || symbol,
                price: quote.price,
                change: quote.change,
                changePercent: quote.changePercent,
                high: quote.high,
                low: quote.low,
                volume: quote.volume
              };
            } catch (err) {
              return {
                symbol,
                name: symbol,
                price: null,
                change: 0,
                changePercent: 0
              };
            }
          })
        );

        return {
          _id: wl._id,
          name: wl.name,
          isDefault: wl.isDefault,
          symbols: symbolsWithPrices,
          createdAt: wl.createdAt,
          updatedAt: wl.updatedAt
        };
      })
    );

    res.json({
      success: true,
      count: enrichedWatchlists.length,
      data: enrichedWatchlists
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/watchlists
 * @desc    Create a new watchlist
 * @access  Private
 */
router.post('/', validateBody(createWatchlistSchema), async (req, res, next) => {
  try {
    const { name, symbols, isDefault } = req.body;

    if (isDefault) {
      await Watchlist.updateMany({ owner: req.user.userId }, { isDefault: false });
    }

    const watchlist = await Watchlist.create({
      owner: req.user.userId,
      name,
      symbols: [...new Set(symbols)],
      isDefault
    });

    res.status(201).json({
      success: true,
      message: 'Watchlist created successfully',
      data: watchlist
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/v1/watchlists/:id
 * @desc    Update watchlist name or symbols
 * @access  Private
 */
router.put('/:id', validateBody(updateWatchlistSchema), async (req, res, next) => {
  try {
    const { name, symbols, isDefault } = req.body;

    if (isDefault) {
      await Watchlist.updateMany({ owner: req.user.userId, _id: { $ne: req.params.id } }, { isDefault: false });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (symbols !== undefined) updateData.symbols = [...new Set(symbols)];
    if (isDefault !== undefined) updateData.isDefault = isDefault;

    const watchlist = await Watchlist.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.userId },
      { $set: updateData },
      { new: true }
    );

    if (!watchlist) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Watchlist updated successfully',
      data: watchlist
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/watchlists/:id/symbols
 * @desc    Add a symbol to a watchlist
 * @access  Private
 */
router.post('/:id/symbols', validateBody(addSymbolSchema), async (req, res, next) => {
  try {
    const { symbol } = req.body;

    const watchlist = await Watchlist.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.userId },
      { $addToSet: { symbols: symbol } },
      { new: true }
    );

    if (!watchlist) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found or access denied'
      });
    }

    res.json({
      success: true,
      message: `Added ${symbol} to watchlist`,
      data: watchlist
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/watchlists/:id/symbols/:symbol
 * @desc    Remove a symbol from a watchlist
 * @access  Private
 */
router.delete('/:id/symbols/:symbol', async (req, res, next) => {
  try {
    const targetSymbol = req.params.symbol.toUpperCase();

    const watchlist = await Watchlist.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.userId },
      { $pull: { symbols: targetSymbol } },
      { new: true }
    );

    if (!watchlist) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found or access denied'
      });
    }

    res.json({
      success: true,
      message: `Removed ${targetSymbol} from watchlist`,
      data: watchlist
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/watchlists/:id
 * @desc    Delete a watchlist
 * @access  Private
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const watchlist = await Watchlist.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.userId
    });

    if (!watchlist) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Watchlist deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
