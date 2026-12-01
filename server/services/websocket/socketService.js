const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('../../utils/logger');
const marketDataService = require('../marketData/marketDataService');

let io = null;
let pollingInterval = null;

const TOP_10_SYMBOLS = [
  'RELIANCE',
  'TCS',
  'HDFCBANK',
  'INFY',
  'ICICIBANK',
  'SBIN',
  'BHARTIARTL',
  'ITC',
  'LT',
  'TATAMOTORS'
];

/**
 * Initialize Socket.IO on HTTP server
 * @param {import('http').Server} httpServer
 */
const init = (httpServer) => {
  if (io) return io;

  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || origin === clientOrigin || origin.startsWith('http://localhost')) {
          callback(null, true);
        } else {
          callback(null, true);
        }
      },
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Socket authentication middleware
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '') ||
        socket.handshake.query?.token;

      if (token) {
        const secret = process.env.JWT_ACCESS_SECRET || 'aitams_access_secret_super_long_key_2024_secure';
        const decoded = jwt.verify(token, secret);
        socket.user = decoded;
      }
      next();
    } catch (err) {
      // Do not reject connection outright to allow public price ticking; user rooms won't auto-join
      logger.debug(`[Socket.IO] Unauthenticated or expired token handshake: ${err.message}`);
      next();
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    logger.info(`[Socket.IO] Client connected: ${socket.id}`);

    // Auto-join authenticated user room
    if (socket.user && (socket.user.userId || socket.user._id || socket.user.id)) {
      const uid = socket.user.userId || socket.user._id || socket.user.id;
      const userRoom = `user:${uid}`;
      socket.join(userRoom);
      socket.join(`user_${uid}`); // Backwards compatibility
      logger.debug(`[Socket.IO] ${socket.id} auto-joined ${userRoom}`);
    }

    // Subscribe to symbol
    socket.on('subscribe_symbol', (symbol) => {
      if (symbol) {
        const clean = symbol.trim().toUpperCase();
        const room = `symbol:${clean}`;
        socket.join(room);
        socket.join(`symbol_${clean}`); // Backwards compatibility
        logger.debug(`[Socket.IO] ${socket.id} subscribed to ${room}`);
      }
    });

    // Unsubscribe from symbol
    socket.on('unsubscribe_symbol', (symbol) => {
      if (symbol) {
        const clean = symbol.trim().toUpperCase();
        const room = `symbol:${clean}`;
        socket.leave(room);
        socket.leave(`symbol_${clean}`);
        logger.debug(`[Socket.IO] ${socket.id} unsubscribed from ${room}`);
      }
    });

    // Compatibility events
    socket.on('join_symbol', (symbol) => {
      if (symbol) {
        const clean = symbol.trim().toUpperCase();
        socket.join(`symbol:${clean}`);
        socket.join(`symbol_${clean}`);
      }
    });

    socket.on('leave_symbol', (symbol) => {
      if (symbol) {
        const clean = symbol.trim().toUpperCase();
        socket.leave(`symbol:${clean}`);
        socket.leave(`symbol_${clean}`);
      }
    });

    socket.on('join_user', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
        socket.join(`user_${userId}`);
      }
    });

    socket.on('disconnect', () => {
      logger.debug(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  // Start polling interval: every 60s fetch top 10 symbol prices and emit to rooms
  if (!pollingInterval) {
    pollingInterval = setInterval(async () => {
      try {
        for (const sym of TOP_10_SYMBOLS) {
          const quote = await marketDataService.getQuote(sym);
          if (quote) {
            emitMarketUpdate(sym, quote);
          }
        }
      } catch (err) {
        logger.error(`[Socket.IO] Error in 60s price polling loop: ${err.message}`);
      }
    }, 60000);

    if (pollingInterval.unref) {
      pollingInterval.unref();
    }
  }

  return io;
};

/**
 * Emit market update to symbol room
 * @param {string} symbol
 * @param {object} data
 */
const emitMarketUpdate = (symbol, data) => {
  if (!io || !symbol) return;
  const clean = symbol.trim().toUpperCase();
  io.to(`symbol:${clean}`).emit('market_update', data);
  io.to(`symbol_${clean}`).emit('price_update', data); // Backwards compatibility
};

/**
 * Emit portfolio update to user room
 * @param {string} userId
 * @param {object} data
 */
const emitPortfolioUpdate = (userId, data) => {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit('portfolio_update', data);
  io.to(`user_${userId}`).emit('portfolio_update', data);
};

const getIO = () => io;

module.exports = {
  init,
  emitMarketUpdate,
  emitPortfolioUpdate,
  getIO
};
