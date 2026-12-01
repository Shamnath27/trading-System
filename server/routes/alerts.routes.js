const express = require('express');
const router = express.Router();
const { z } = require('zod');

const Alert = require('../models/Alert');
const Notification = require('../models/Notification');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const marketDataService = require('../services/marketData/marketDataService');
const { getIO } = require('../services/websocket/socketService');
const logger = require('../utils/logger');

router.use(authenticate);

const conditionSchema = z.object({
  type: z.enum(['price', 'rsi', 'volume', 'macd']).default('price'),
  operator: z.enum(['gt', 'lt', 'cross', 'cross_above', 'cross_below']),
  value: z.number({ required_error: 'Condition target value is required' }),
  timeframe: z.string().optional().default('1D')
});

const createAlertSchema = z.object({
  symbol: z.string().min(1, 'Symbol is required').trim().toUpperCase(),
  name: z.string().optional().default(''),
  condition: conditionSchema,
  notificationMethod: z.enum(['push', 'email', 'both']).default('push'),
  message: z.string().optional().default('')
});

const updateAlertSchema = z.object({
  symbol: z.string().trim().toUpperCase().optional(),
  name: z.string().optional(),
  condition: conditionSchema.optional(),
  status: z.enum(['active', 'triggered', 'paused']).optional(),
  notificationMethod: z.enum(['push', 'email', 'both']).optional(),
  message: z.string().optional()
});

/**
 * @route   GET /api/v1/alerts
 * @desc    List user's alerts
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const alerts = await Alert.find({ owner: userId }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/alerts
 * @desc    Create alert {symbol, name, condition{type,operator,value,timeframe}, notificationMethod}
 */
router.post('/', validate(createAlertSchema), async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const { symbol, name, condition, notificationMethod, message } = req.body;

    const alert = await Alert.create({
      owner: userId,
      symbol,
      name: name || `${symbol} ${condition.type.toUpperCase()} ${condition.operator} ${condition.value}`,
      condition,
      notificationMethod: notificationMethod || 'push',
      message: message || '',
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Alert created successfully',
      data: alert
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/v1/alerts/:id
 * @desc    Update alert
 */
router.put('/:id', validate(updateAlertSchema), async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, owner: userId },
      { $set: req.body },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Alert updated successfully',
      data: alert
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/alerts/:id
 * @desc    Delete alert
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const alert = await Alert.findOneAndDelete({
      _id: req.params.id,
      owner: userId
    });

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Alert deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Core alert evaluation logic
 */
const checkActiveAlerts = async (ioInstance = null) => {
  const io = ioInstance || getIO();
  const triggeredList = [];

  try {
    const activeAlerts = await Alert.find({ status: 'active' });
    if (!activeAlerts || activeAlerts.length === 0) return triggeredList;

    for (const alert of activeAlerts) {
      try {
        let isTriggered = false;
        let currentValue = 0;

        if (alert.condition.type === 'price') {
          const quote = await marketDataService.getQuote(alert.symbol);
          if (!quote || !quote.price) continue;
          currentValue = quote.price;

          const target = alert.condition.value;
          const op = alert.condition.operator;

          if ((op === 'gt' || op === 'cross_above') && currentValue >= target) {
            isTriggered = true;
          } else if ((op === 'lt' || op === 'cross_below') && currentValue <= target) {
            isTriggered = true;
          } else if (op === 'cross') {
            const diffPct = Math.abs(currentValue - target) / target;
            if (diffPct <= 0.005) isTriggered = true;
          }
        } else if (alert.condition.type === 'rsi') {
          const rsiData = await marketDataService.getIndicator(alert.symbol, 'RSI');
          currentValue = rsiData?.current || 50;
          const target = alert.condition.value;
          const op = alert.condition.operator;

          if ((op === 'gt' || op === 'cross_above') && currentValue >= target) {
            isTriggered = true;
          } else if ((op === 'lt' || op === 'cross_below') && currentValue <= target) {
            isTriggered = true;
          }
        }

        if (isTriggered) {
          alert.status = 'triggered';
          alert.triggeredAt = new Date();
          await alert.save();

          // Create notification record
          await Notification.create({
            owner: alert.owner,
            type: 'alert',
            title: `Alert Triggered: ${alert.symbol}`,
            message: `${alert.name || alert.symbol} met condition ${alert.condition.operator} ${alert.condition.value} (Current: ${currentValue})`,
            data: {
              alertId: alert._id,
              symbol: alert.symbol,
              condition: alert.condition,
              currentValue
            }
          });

          if (io) {
            const payload = {
              alertId: alert._id,
              symbol: alert.symbol,
              name: alert.name,
              currentValue,
              condition: alert.condition,
              triggeredAt: alert.triggeredAt
            };
            io.to(`user:${alert.owner}`).emit('alert_triggered', payload);
            io.to(`user_${alert.owner}`).emit('alert_triggered', payload);
          }

          triggeredList.push({
            alertId: alert._id,
            symbol: alert.symbol,
            currentValue
          });
        }
      } catch (err) {
        logger.warn(`[AlertChecker] Error checking alert ${alert._id}: ${err.message}`);
      }
    }
  } catch (error) {
    logger.error(`[AlertChecker] Critical error: ${error.message}`);
  }

  return triggeredList;
};

/**
 * @route   POST /api/v1/alerts/check
 * @desc    Trigger manual check of active alerts (for demo / testing)
 */
router.post('/check', async (req, res, next) => {
  try {
    const triggered = await checkActiveAlerts();
    res.json({
      success: true,
      message: 'Alert evaluation completed',
      triggeredCount: triggered.length,
      triggered
    });
  } catch (error) {
    next(error);
  }
});

let checkerInterval = null;
const startAlertChecker = (ioInstance = null) => {
  if (!checkerInterval) {
    checkerInterval = setInterval(() => checkActiveAlerts(ioInstance), 60000);
    logger.info('[AlertChecker] Background alert evaluation active (60s loop)');
  }
};

router.startAlertChecker = startAlertChecker;
router.checkActiveAlerts = checkActiveAlerts;
router.router = router;

module.exports = router;
