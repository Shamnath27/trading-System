const express = require('express');
const router = express.Router();
const { z } = require('zod');

const Portfolio = require('../models/Portfolio');
const Holding = require('../models/Holding');
const Transaction = require('../models/Transaction');
const Trade = require('../models/Trade');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const portfolioService = require('../services/portfolioService');

router.use(authenticate);

const createPortfolioSchema = z.object({
  name: z.string().min(1, 'Portfolio name is required').trim(),
  description: z.string().optional().default(''),
  cashBalance: z.number().min(0, 'Cash balance cannot be negative').optional().default(100000),
  currency: z.string().optional().default('INR')
});

/**
 * @route   GET /api/v1/portfolios
 * @desc    List all portfolios for the authenticated user with total values
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const portfolios = await Portfolio.find({
      owner: userId,
      isDeleted: false
    }).sort({ isDefault: -1, createdAt: -1 });

    const enriched = await Promise.all(
      portfolios.map(async (p) => {
        try {
          return await portfolioService.getPortfolioWithValues(p._id, userId);
        } catch (e) {
          return {
            ...p.toObject(),
            totalCost: 0,
            totalHoldingsValue: 0,
            totalValue: p.cashBalance,
            unrealizedPnL: 0,
            totalReturn: 0,
            holdings: []
          };
        }
      })
    );

    res.json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/portfolios
 * @desc    Create a new portfolio { name, description, cashBalance }
 */
router.post('/', validate(createPortfolioSchema), async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const { name, description, cashBalance, currency } = req.body;

    const portfolio = await Portfolio.create({
      owner: userId,
      name,
      description,
      cashBalance: cashBalance !== undefined ? cashBalance : 100000,
      currency: currency || 'INR'
    });

    if (portfolio.cashBalance > 0) {
      await Transaction.create({
        portfolio: portfolio._id,
        type: 'deposit',
        symbol: 'CASH',
        quantity: 1,
        price: portfolio.cashBalance,
        totalAmount: portfolio.cashBalance,
        currency: portfolio.currency,
        notes: 'Initial cash deposit'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Portfolio created successfully',
      data: portfolio
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/portfolios/:id
 * @desc    Get portfolio with holdings and current prices
 */
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const data = await portfolioService.getPortfolioWithValues(req.params.id, userId);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/portfolios/:id/holdings
 * @desc    Get holdings with live P&L
 */
router.get('/:id/holdings', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const data = await portfolioService.getPortfolioWithValues(req.params.id, userId);

    res.json({
      success: true,
      portfolioId: data._id,
      portfolioName: data.name,
      cashBalance: data.cashBalance,
      totalInvested: data.totalCost,
      totalCurrentValue: data.totalHoldingsValue,
      totalPortfolioValue: data.totalValue,
      totalUnrealizedPnL: data.unrealizedPnL,
      totalReturnPercent: data.totalReturn,
      holdings: data.holdings
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/portfolios/:id/transactions
 * @desc    Get paginated transaction history
 */
router.get('/:id/transactions', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const portfolio = await Portfolio.findOne({
      _id: req.params.id,
      owner: userId,
      isDeleted: false
    });

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found or access denied'
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      Transaction.find({ portfolio: portfolio._id })
        .sort({ executedAt: -1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments({ portfolio: portfolio._id })
    ]);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/portfolios/:id/trades
 * @desc    Get trades with P&L
 */
router.get('/:id/trades', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const portfolio = await Portfolio.findOne({
      _id: req.params.id,
      owner: userId,
      isDeleted: false
    });

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found or access denied'
      });
    }

    const { status } = req.query;
    const query = { portfolio: portfolio._id };
    if (status) query.status = status;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [trades, total] = await Promise.all([
      Trade.find(query)
        .sort({ openedAt: -1 })
        .skip(skip)
        .limit(limit),
      Trade.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: trades,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/portfolios/:id
 * @desc    Soft delete a portfolio
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const portfolio = await Portfolio.findOneAndUpdate(
      { _id: req.params.id, owner: userId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found or already deleted'
      });
    }

    res.json({
      success: true,
      message: 'Portfolio deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
