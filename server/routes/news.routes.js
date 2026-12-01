const express = require('express');
const router = express.Router();

const { authenticate } = require('../middleware/auth');
const newsAdapter = require('../services/marketData/newsAdapter');
const NewsArticle = require('../models/NewsArticle');
const cache = require('../utils/cache');

router.use(authenticate);

/**
 * Basic keyword-based sentiment analyzer
 */
const analyzeSentiment = (text) => {
  const positiveWords = [
    'rally', 'growth', 'gain', 'gains', 'surge', 'surges', 'profit', 'profits',
    'record', 'high', 'bullish', 'outperform', 'upgrade', 'beat', 'expansion',
    'soar', 'strong', 'boost', 'positive', 'rebound'
  ];
  const negativeWords = [
    'fall', 'falls', 'drop', 'drops', 'plunge', 'loss', 'losses', 'slump',
    'bearish', 'downgrade', 'miss', 'decline', 'declines', 'concern', 'risk',
    'weak', 'tumble', 'slash', 'crash', 'negative'
  ];

  const lower = (text || '').toLowerCase();
  let score = 0;

  positiveWords.forEach((word) => {
    if (lower.includes(word)) score += 1;
  });
  negativeWords.forEach((word) => {
    if (lower.includes(word)) score -= 1;
  });

  if (score > 0) return { sentiment: 'positive', score: Math.min(100, 50 + score * 15) };
  if (score < 0) return { sentiment: 'negative', score: Math.max(0, 50 + score * 15) };
  return { sentiment: 'neutral', score: 50 };
};

/**
 * @route   GET /api/v1/news
 * @desc    Fetch financial news with category/symbol filter and pagination
 * @query   category, symbol, page, limit
 */
router.get('/', async (req, res, next) => {
  try {
    const { category, symbol } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const queryTerm = symbol ? symbol.trim().toUpperCase() : category ? `finance ${category}` : 'finance stock market NSE';

    // 1. Fetch live news from newsAdapter
    const fetched = await newsAdapter.getFinancialNews(queryTerm, limit);

    // 2. Cache / upsert into MongoDB NewsArticle
    const articlesToSave = fetched.map((art) => {
      const sentimentAnalysis = analyzeSentiment(`${art.title} ${art.description}`);
      return {
        title: art.title,
        description: art.description,
        url: art.url,
        urlToImage: art.urlToImage,
        publishedAt: art.publishedAt ? new Date(art.publishedAt) : new Date(),
        source: art.source || { name: 'Financial News' },
        sentiment: sentimentAnalysis.sentiment,
        sentimentScore: sentimentAnalysis.score,
        symbols: symbol ? [symbol.toUpperCase()] : [],
        category: category || 'general',
        fetchedAt: new Date()
      };
    });

    for (const item of articlesToSave) {
      if (item.url) {
        try {
          await NewsArticle.findOneAndUpdate(
            { url: item.url },
            { $set: item },
            { upsert: true, new: true }
          );
        } catch (e) {
          // ignore duplicate race condition
        }
      }
    }

    // 3. Query from DB with sorting & pagination
    const dbFilter = {};
    if (symbol) dbFilter.symbols = symbol.toUpperCase();
    if (category) dbFilter.category = category;

    const [articles, total] = await Promise.all([
      NewsArticle.find(dbFilter)
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit),
      NewsArticle.countDocuments(dbFilter)
    ]);

    res.json({
      success: true,
      data: articles.length > 0 ? articles : articlesToSave,
      pagination: {
        page,
        limit,
        total: total || articlesToSave.length,
        totalPages: Math.ceil((total || articlesToSave.length) / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/news/sentiment/:symbol
 * @desc    Recent news for symbol with sentiment labels and aggregate breakdown
 */
router.get('/sentiment/:symbol', async (req, res, next) => {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();
    const articles = await newsAdapter.getFinancialNews(symbol, 10);

    let positiveCount = 0;
    let negativeCount = 0;
    let neutralCount = 0;

    const labeled = articles.map((art) => {
      const analysis = analyzeSentiment(`${art.title} ${art.description}`);
      if (analysis.sentiment === 'positive') positiveCount++;
      else if (analysis.sentiment === 'negative') negativeCount++;
      else neutralCount++;

      return {
        ...art,
        sentiment: analysis.sentiment,
        sentimentScore: analysis.score
      };
    });

    const total = labeled.length || 1;
    let overallSentiment = 'neutral';
    if (positiveCount > negativeCount) overallSentiment = 'positive';
    else if (negativeCount > positiveCount) overallSentiment = 'negative';

    const aggregateScore = Math.round(((positiveCount - negativeCount) / total + 1) * 50);

    res.json({
      success: true,
      symbol,
      data: {
        overallSentiment,
        sentimentScore: aggregateScore,
        breakdown: {
          positive: positiveCount,
          neutral: neutralCount,
          negative: negativeCount,
          total
        },
        articles: labeled
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
