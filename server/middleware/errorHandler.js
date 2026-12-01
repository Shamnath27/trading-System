const logger = require('../utils/logger');

/**
 * Global Express Error Handling Middleware
 * Returns standard JSON response:
 * { success: false, error: { message, code, details } }
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected internal error occurred';
  let details = err.details || null;

  // Handle Mongoose Validation Error (400)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed for one or more fields';
    details = Object.values(err.errors || {}).map((val) => ({
      field: val.path,
      message: val.message,
      value: val.value
    }));
  }

  // Handle Mongoose CastError (e.g. invalid ObjectId) (400)
  else if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID_FORMAT';
    message = `Invalid format for field: ${err.path}`;
    details = {
      path: err.path,
      value: err.value
    };
  }

  // Handle Mongoose Duplicate Key Error (11000) (409)
  else if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_ENTRY';
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const val = err.keyValue ? err.keyValue[field] : '';
    message = `Duplicate value '${val}' for unique field: ${field}`;
    details = { field, value: val };
  }

  // Handle JWT Malformed / Signature Errors (401)
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Invalid or malformed authentication token';
  }

  // Handle JWT Token Expired (401)
  else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Authentication token has expired';
  }

  // Log errors in development mode or non-production
  if (process.env.NODE_ENV !== 'production') {
    logger.error(`[Error] ${req.method} ${req.originalUrl || req.url} - Status ${statusCode} [${code}]: ${message}`);
    if (err.stack) {
      console.error(err.stack);
    }
  }

  res.status(statusCode).json({
    success: false,
    message, // Backwards compatibility for frontend
    error: {
      message,
      code,
      details,
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
    }
  });
};

module.exports = errorHandler;
