const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema(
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
    exchange: {
      type: String,
      default: 'NSE',
      uppercase: true,
      trim: true
    },
    assetType: {
      type: String,
      enum: ['stock', 'crypto', 'index'],
      default: 'stock'
    },
    companyName: {
      type: String,
      trim: true,
      default: ''
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative']
    },
    avgCostPrice: {
      type: Number,
      required: true,
      min: [0, 'Average cost price cannot be negative']
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
      trim: true
    },
    lastUpdatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

holdingSchema.index({ portfolio: 1, symbol: 1 });

/**
 * Calculate current total market value based on live price
 */
holdingSchema.methods.currentValue = function (currentPrice) {
  const price = typeof currentPrice === 'number' ? currentPrice : this.avgCostPrice;
  return +(this.quantity * price).toFixed(2);
};

/**
 * Calculate absolute unrealized Profit/Loss based on live price
 */
holdingSchema.methods.unrealizedPnL = function (currentPrice) {
  const price = typeof currentPrice === 'number' ? currentPrice : this.avgCostPrice;
  return +((price - this.avgCostPrice) * this.quantity).toFixed(2);
};

/**
 * Calculate unrealized Profit/Loss percentage based on live price
 */
holdingSchema.methods.unrealizedPnLPercent = function (currentPrice) {
  if (this.avgCostPrice <= 0) return 0;
  const price = typeof currentPrice === 'number' ? currentPrice : this.avgCostPrice;
  return +(((price - this.avgCostPrice) / this.avgCostPrice) * 100).toFixed(2);
};

const Holding = mongoose.model('Holding', holdingSchema);

module.exports = Holding;
