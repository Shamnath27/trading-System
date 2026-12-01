const express = require('express');
const router = express.Router();
const { z } = require('zod');

const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const portfolioService = require('../services/portfolioService');
const { emitPortfolioUpdate } = require('../services/websocket/socketService');

router.use(authenticate);

const paperOrderSchema = z.object({
  portfolioId: z.string().min(1, 'Portfolio ID is required'),
  symbol: z.string().min(1, 'Symbol is required').toUpperCase().trim(),
  companyName: z.string().optional().default(''),
  side: z.enum(['buy', 'sell']),
  quantity: z.number().positive('Quantity must be greater than zero'),
  orderType: z.enum(['market', 'limit']).default('market'),
  limitPrice: z.number().positive().optional(),
  notes: z.string().optional().default(''),
  assetType: z.enum(['stock', 'crypto', 'index']).optional().default('stock')
});

/**
 * @route   POST /api/v1/orders
 * @desc    Execute paper order (market or limit)
 */
router.post('/', validate(paperOrderSchema), async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const {
      portfolioId,
      symbol,
      companyName,
      side,
      quantity,
      orderType,
      limitPrice,
      notes,
      assetType
    } = req.body;

    const result = await portfolioService.executePaperOrder(portfolioId, userId, {
      symbol,
      companyName,
      side,
      quantity,
      orderType,
      limitPrice,
      notes,
      assetType
    });

    // Emit live portfolio update over Socket.IO
    emitPortfolioUpdate(userId.toString(), {
      portfolioId,
      type: 'ORDER_EXECUTED',
      order: result.order,
      remainingCash: result.portfolio.remainingCash,
      timestamp: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      message: `Paper order executed successfully: ${side.toUpperCase()} ${quantity} ${symbol}`,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
