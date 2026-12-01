const mongoose = require('mongoose');

const newsArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    url: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    urlToImage: {
      type: String,
      default: ''
    },
    publishedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    source: {
      name: {
        type: String,
        default: 'Financial News'
      },
      id: {
        type: String,
        default: null
      }
    },
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
      default: 'neutral',
      index: true
    },
    sentimentScore: {
      type: Number,
      default: 50
    },
    symbols: [
      {
        type: String,
        uppercase: true,
        trim: true
      }
    ],
    category: {
      type: String,
      default: 'general',
      trim: true
    },
    fetchedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Virtual for imageUrl backwards compatibility
newsArticleSchema.virtual('imageUrl').get(function () {
  return this.urlToImage;
});

newsArticleSchema.index({ publishedAt: -1 });
newsArticleSchema.index({ symbols: 1, publishedAt: -1 });
newsArticleSchema.index({ category: 1, publishedAt: -1 });

const NewsArticle = mongoose.model('NewsArticle', newsArticleSchema);

module.exports = NewsArticle;
