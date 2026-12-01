const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Watchlist owner is required'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Watchlist name is required'],
      trim: true,
      default: 'My Watchlist'
    },
    symbols: [
      {
        type: String,
        uppercase: true,
        trim: true
      }
    ],
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

watchlistSchema.index({ owner: 1, name: 1 });

const Watchlist = mongoose.model('Watchlist', watchlistSchema);

module.exports = Watchlist;
