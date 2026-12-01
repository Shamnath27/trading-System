/**
 * ANSI Color Constants for Terminal Output
 */
const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  gray: '\x1b[90m'
};

/**
 * Format current timestamp as [YYYY-MM-DD HH:mm:ss]
 */
const getTimestamp = () => {
  const now = new Date();
  return now.toISOString().replace('T', ' ').substring(0, 19);
};

const formatMessage = (level, color, message, ...optionalParams) => {
  const ts = `${COLORS.gray}[${getTimestamp()}]${COLORS.reset}`;
  const lvl = `${color}${COLORS.bright}[${level.toUpperCase()}]${COLORS.reset}`;
  return [`${ts} ${lvl} ${message}`, ...optionalParams];
};

const logger = {
  info: (message, ...params) => {
    console.log(...formatMessage('info', COLORS.green, message, ...params));
  },

  warn: (message, ...params) => {
    console.warn(...formatMessage('warn', COLORS.yellow, message, ...params));
  },

  error: (message, ...params) => {
    console.error(...formatMessage('error', COLORS.red, message, ...params));
  },

  debug: (message, ...params) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(...formatMessage('debug', COLORS.cyan, message, ...params));
    }
  }
};

module.exports = logger;
