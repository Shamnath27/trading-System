const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { z } = require('zod');

const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const cache = require('../utils/cache');

// Admin protection applied to all routes
router.use(authenticate);
router.use(requireRole('admin'));

const updateUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['user', 'admin']).optional()
});

/**
 * @route   GET /api/v1/admin/users
 * @desc    All users (paginated, without passwordHash)
 */
router.get('/users', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const search = (req.query.search || '').trim();

    const query = {};
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash -refreshToken -__v')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: users,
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
 * @route   PUT /api/v1/admin/users/:id
 * @desc    Toggle isActive, change role
 */
router.put('/users/:id', validate(updateUserSchema), async (req, res, next) => {
  try {
    const currentAdminId = (req.user._id || req.user.userId).toString();
    const targetUserId = req.params.id;
    const { isActive, role } = req.body;

    // Prevent self-demotion or self-deactivation
    if (targetUserId === currentAdminId && (isActive === false || role === 'user')) {
      return res.status(400).json({
        success: false,
        message: 'Cannot demote or deactivate your own administrator account'
      });
    }

    const updates = {};
    if (isActive !== undefined) updates.isActive = isActive;
    if (role !== undefined) updates.role = role;

    const user = await User.findByIdAndUpdate(
      targetUserId,
      { $set: updates },
      { new: true }
    ).select('-passwordHash -refreshToken -__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await AuditLog.create({
      actor: currentAdminId,
      event: 'ADMIN_USER_UPDATED',
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || '',
      severity: 'warning',
      metadata: { targetUserId: user._id, updates }
    });

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/admin/audit-logs
 * @desc    Paginated audit logs
 */
router.get('/audit-logs', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const { event, actorId, severity } = req.query;

    const query = {};
    if (event) query.event = event;
    if (actorId) query.actor = actorId;
    if (severity) query.severity = severity;

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('actor', 'email name')
        .sort({ timestamp: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      AuditLog.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: logs,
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
 * @route   GET /api/v1/admin/system-status
 * @desc    System diagnostics: {mongoStatus, cacheStats, providerStatus{alphaVantage,coinGecko}, uptime, memoryUsage}
 */
router.get('/system-status', async (req, res, next) => {
  try {
    const mongoStatus =
      mongoose.connection.readyState === 1
        ? 'connected'
        : mongoose.connection.readyState === 2
        ? 'connecting'
        : 'disconnected';

    const cacheStats = cache.stats();
    const memory = process.memoryUsage();

    const alphaVantageStatus = process.env.ALPHA_VANTAGE_API_KEY && process.env.ALPHA_VANTAGE_API_KEY !== 'demo' ? 'active' : 'demo-mode';
    const coinGeckoStatus = 'active';

    res.json({
      success: true,
      mongoStatus,
      cacheStats,
      providerStatus: {
        alphaVantage: alphaVantageStatus,
        coinGecko: coinGeckoStatus
      },
      uptime: Math.floor(process.uptime()),
      memoryUsage: {
        rssMb: +(memory.rss / (1024 * 1024)).toFixed(2),
        heapUsedMb: +(memory.heapUsed / (1024 * 1024)).toFixed(2),
        heapTotalMb: +(memory.heapTotal / (1024 * 1024)).toFixed(2)
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
