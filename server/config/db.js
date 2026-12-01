const mongoose = require('mongoose');
const logger = require('../utils/logger');

/**
 * Connect to MongoDB with retry logic (3 retries, 5s delay)
 */
const connectDB = async (retries = 5, delayMs = 8000) => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/aitams';

  // Attach event handlers only once
  if (mongoose.connection.listenerCount('connected') === 0) {
    mongoose.connection.on('connected', () => {
      logger.info(`[MongoDB] Connected to database: ${mongoose.connection.name}`);
    });

    mongoose.connection.on('error', (err) => {
      logger.error(`[MongoDB] Runtime connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('[MongoDB] Disconnected from database');
    });

    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        logger.info('[MongoDB] Connection closed due to application termination');
      } catch (e) {
        // ignore
      }
      process.exit(0);
    });
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      logger.info(`[MongoDB] Connection attempt ${attempt} of ${retries} to ${mongoUri}`);
      await mongoose.connect(mongoUri, {
        autoIndex: true,
        serverSelectionTimeoutMS: 30000,  // 30s for Atlas (cloud DNS + TLS handshake)
        connectTimeoutMS: 30000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
        retryWrites: true
      });
      logger.info(`[MongoDB] Successfully connected on attempt ${attempt}`);
      return mongoose.connection;
    } catch (error) {
      logger.error(`[MongoDB] Attempt ${attempt} failed: ${error.message}`);
      if (attempt < retries) {
        logger.warn(`[MongoDB] Waiting ${delayMs / 1000}s before retry...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        logger.error(`[MongoDB] All ${retries} connection attempts failed`);
        throw error;
      }
    }
  }
};

module.exports = connectDB;
