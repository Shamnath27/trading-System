const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth.routes');
const marketRoutes = require('./routes/market.routes');
const portfolioRoutes = require('./routes/portfolio.routes');
const paperOrdersRoutes = require('./routes/paperOrders.routes');
const performanceRoutes = require('./routes/performance.routes');
const analysisRoutes = require('./routes/analysis.routes');
const aiRoutes = require('./routes/ai.routes');
const newsRoutes = require('./routes/news.routes');
const journalRoutes = require('./routes/journal.routes');
const alertRoutes = require('./routes/alerts.routes');
const watchlistRoutes = require('./routes/watchlist.routes');
const notificationRoutes = require('./routes/notifications.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// CORS configuration
const allowedOrigins = [
  process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  'http://localhost:5173',
  'http://localhost:3000',
  // Add your Vercel URL here after deployment, e.g.:
  // 'https://atms-client.vercel.app'
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()) : [])
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile, curl, Render health checks)
      if (!origin) return callback(null, true);
      if (allowedOrigins.some(o => origin === o || origin.endsWith('.vercel.app') || origin.includes('localhost'))) {
        return callback(null, true);
      }
      return callback(null, true); // Dev-friendly: allow all during development
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Rate Limiter: windowMs 15min, max 200
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP, please try again after 15 minutes.'
    }
  }
});

// Health check endpoints
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    name: 'AITAMS Trading Engine API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Apply rate limiting to all /api/v1 routes
app.use('/api/v1', apiLimiter);

// Mount all routes under /api/v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/market', marketRoutes);
app.use('/api/v1/portfolios', portfolioRoutes);
app.use('/api/v1/portfolio', portfolioRoutes); // Alias
app.use('/api/v1/orders', paperOrdersRoutes);
app.use('/api/v1/paper-orders', paperOrdersRoutes); // Alias
app.use('/api/v1/performance', performanceRoutes);
app.use('/api/v1/analysis', analysisRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/news', newsRoutes);
app.use('/api/v1/journal', journalRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/watchlists', watchlistRoutes);
app.use('/api/v1/watchlist', watchlistRoutes); // Alias
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
    error: {
      code: 'NOT_FOUND',
      message: `Resource not found: ${req.method} ${req.originalUrl}`
    }
  });
});

// Global Error Handler at bottom
app.use(errorHandler);

module.exports = app;
