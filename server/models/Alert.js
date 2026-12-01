const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Alert owner is required'],
      index: true
    },
    symbol: {
      type: String,
      required: [true, 'Symbol is required'],
      uppercase: true,
      trim: true,
      index: true
    },
    name: {
      type: String,
      trim: true,
      default: ''
    },
    condition: {
      type: {
        type: String,
        enum: ['price', 'rsi', 'volume', 'macd'],
        required: true,
        default: 'price'
      },
      operator: {
        type: String,
        enum: ['gt', 'lt', 'cross', 'cross_above', 'cross_below'],
        required: true,
        default: 'gt'
      },
      value: {
        type: Number,
        required: [true, 'Condition target value is required']
      },
      timeframe: {
        type: String,
        default: '1D'
      }
    },
    status: {
      type: String,
      enum: ['active', 'triggered', 'paused'],
      default: 'active',
      index: true
    },
    notificationMethod: {
      type: String,
      enum: ['push', 'email', 'both'],
      default: 'push'
    },
    message: {
      type: String,
      trim: true,
      default: ''
    },
    triggeredAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

alertSchema.index({ status: 1, symbol: 1 });
alertSchema.index({ owner: 1, createdAt: -1 });

const Alert = mongoose.model('Alert', alertSchema);

module.exports = Alert;
