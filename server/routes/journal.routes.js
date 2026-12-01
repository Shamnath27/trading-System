const express = require('express');
const router = express.Router();
const { z } = require('zod');

const JournalEntry = require('../models/JournalEntry');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.use(authenticate);

const createJournalSchema = z.object({
  tradeId: z.string().optional().nullable(),
  title: z.string().min(1, 'Title is required').trim(),
  content: z.string().min(1, 'Content is required').trim(),
  strategy: z.string().optional().default(''),
  emotions: z.array(z.string()).optional().default([]),
  mistakes: z.array(z.string()).optional().default([]),
  lessons: z.array(z.string()).optional().default([]),
  rating: z.number().min(1).max(5).optional().default(3),
  tags: z.array(z.string()).optional().default([])
});

const updateJournalSchema = createJournalSchema.partial();

/**
 * @route   GET /api/v1/journal
 * @desc    List entries with pagination and filters
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;

    const query = { owner: userId, isDeleted: false };
    if (req.query.strategy) query.strategy = req.query.strategy;
    if (req.query.rating) query.rating = parseInt(req.query.rating, 10);
    if (req.query.tag) query.tags = req.query.tag;

    const [entries, total] = await Promise.all([
      JournalEntry.find(query)
        .populate('trade', 'symbol side entryPrice exitPrice pnl pnlPercent status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      JournalEntry.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: entries,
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
 * @route   POST /api/v1/journal
 * @desc    Create journal entry {tradeId?, title, content, strategy, emotions[], mistakes[], lessons[], rating, tags[]}
 */
router.post('/', validate(createJournalSchema), async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const {
      tradeId,
      title,
      content,
      strategy,
      emotions,
      mistakes,
      lessons,
      rating,
      tags
    } = req.body;

    const entry = await JournalEntry.create({
      owner: userId,
      trade: tradeId || null,
      title,
      content,
      strategy: strategy || '',
      emotions: emotions || [],
      mistakes: Array.isArray(mistakes) ? mistakes : mistakes ? [mistakes] : [],
      lessons: Array.isArray(lessons) ? lessons : lessons ? [lessons] : [],
      rating: rating || 3,
      tags: tags || []
    });

    res.status(201).json({
      success: true,
      message: 'Journal entry created successfully',
      data: entry
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/journal/:id
 * @desc    Get single journal entry
 */
router.get('/:id', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const entry = await JournalEntry.findOne({
      _id: req.params.id,
      owner: userId,
      isDeleted: false
    }).populate('trade');

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found or access denied'
      });
    }

    res.json({
      success: true,
      data: entry
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/v1/journal/:id
 * @desc    Update journal entry
 */
router.put('/:id', validate(updateJournalSchema), async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const updateData = { ...req.body };
    if (updateData.tradeId !== undefined) {
      updateData.trade = updateData.tradeId || null;
      delete updateData.tradeId;
    }

    const entry = await JournalEntry.findOneAndUpdate(
      { _id: req.params.id, owner: userId, isDeleted: false },
      { $set: updateData },
      { new: true }
    ).populate('trade');

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Journal entry updated successfully',
      data: entry
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/journal/:id
 * @desc    Soft delete journal entry
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const entry = await JournalEntry.findOneAndUpdate(
      { _id: req.params.id, owner: userId, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true }
    );

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Journal entry soft deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
