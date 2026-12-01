const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Portfolio owner is required'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Portfolio name is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    cashBalance: {
      type: Number,
      default: 100000,
      min: [0, 'Cash balance cannot be negative']
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
      trim: true
    },
    isDefault: {
      type: Boolean,
      default: false
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

portfolioSchema.index({ owner: 1, isDeleted: 1 });

const Portfolio = mongoose.model('Portfolio', portfolioSchema);

module.exports = Portfolio;
