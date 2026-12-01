const mongoose = require('mongoose');

const journalEntrySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required'],
      index: true
    },
    trade: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trade',
      default: null,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Journal title is required'],
      trim: true
    },
    content: {
      type: String,
      required: [true, 'Journal content is required'],
      trim: true
    },
    strategy: {
      type: String,
      trim: true,
      default: ''
    },
    emotions: [
      {
        type: String,
        trim: true
      }
    ],
    mistakes: [
      {
        type: String,
        trim: true
      }
    ],
    lessons: [
      {
        type: String,
        trim: true
      }
    ],
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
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

journalEntrySchema.index({ owner: 1, isDeleted: 1, createdAt: -1 });

const JournalEntry = mongoose.model('JournalEntry', journalEntrySchema);

module.exports = JournalEntry;
