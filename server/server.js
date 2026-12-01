require('dotenv').config();

const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const socketService = require('./services/websocket/socketService');
const { startAlertChecker } = require('./routes/alerts.routes');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Attach Socket.IO to HTTP server
const io = socketService.init(server);

// Start alert checker with Socket.IO instance
startAlertChecker(io);

// Connect to MongoDB and start listening
const start = async () => {
  try {
    await connectDB(5, 8000);
    logger.info('[ATMS] Database connected successfully');
  } catch (dbErr) {
    logger.error(`[ATMS] Database connection failed: ${dbErr.message}`);
    logger.warn('[ATMS] Starting server with in-memory fallbacks enabled...');
  }

  server.listen(PORT, () => {
    logger.info('====================================================');
    logger.info(`[ATMS API Server] Running on http://localhost:${PORT}`);
    logger.info(`[ATMS API Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`[ATMS API Server] Real-time Socket.IO engine attached`);
    logger.info('====================================================');
  });
};

start();

// Process-level error handling
process.on('unhandledRejection', (reason, promise) => {
  logger.error('[Process] Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('[Process] Uncaught Exception:', error);
});

module.exports = server;
module.exports.server = server;
module.exports.app = app;
module.exports.io = io;
