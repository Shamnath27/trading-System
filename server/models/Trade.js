const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema(
  {
    portfolio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: [true, 'Portfolio reference is required'],
      index: true
    },
    symbol: {
      type: String,
      required: [true, 'Symbol is required'],
      uppercase: true,
      trim: true
    },
    companyName: {
      type: String,
      trim: true,
      default: ''
    },
    side: {
      type: String,
      enum: ['long', 'short'],
      default: 'long',
      required: true
    },
    entryPrice: {
      type: Number,
      required: [true, 'Entry price is required'],
      min: [0, 'Entry price cannot be negative']
    },
    exitPrice: {
      type: Number,
      default: null
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative']
    },
    fees: {
      type: Number,
      default: 0,
      min: [0, 'Fees cannot be negative']
    },
    openedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    closedAt: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
      index: true
    },
    pnl: {
      type: Number,
      default: 0
    },
    pnlPercent: {
      type: Number,
      default: 0
    },
    strategy: {
      type: String,
      trim: true,
      default: 'Manual'
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

tradeSchema.index({ portfolio: 1, status: 1 });
tradeSchema.index({ portfolio: 1, openedAt: -1 });

const Trade = mongoose.model('Trade', tradeSchema);

module.exports = Trade;
