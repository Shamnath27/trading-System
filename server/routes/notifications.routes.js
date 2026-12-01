const express = require('express');
const router = express.Router();

const Notification = require('../models/Notification');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

/**
 * @route   GET /api/v1/notifications
 * @desc    List user notifications (isRead:false first, limit 50)
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;

    const notifications = await Notification.find({ owner: userId })
      .sort({ isRead: 1, createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      owner: userId,
      isRead: false
    });

    res.json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/v1/notifications/read-all
 * @desc    Mark all user notifications as read
 */
router.put('/read-all', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;

    const result = await Notification.updateMany(
      { owner: userId, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read',
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/v1/notifications/:id/read
 * @desc    Mark a single notification as read
 */
router.put('/:id/read', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;

    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, owner: userId },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/notifications/:id
 * @desc    Delete a notification
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;

    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      owner: userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found or access denied'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
