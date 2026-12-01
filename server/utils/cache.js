const logger = require('./logger');

/**
 * In-memory Cache implementation using Map with TTL and statistics
 */
class InMemoryCache {
  constructor(defaultTTL = 60) {
    this.store = new Map();
    this.defaultTTL = defaultTTL; // default 60 seconds
    this.hits = 0;
    this.misses = 0;

    // Periodic sweep for expired items every 60 seconds
    this.cleanupTimer = setInterval(() => {
      this.purgeExpired();
    }, 60000);

    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  /**
   * Set cache item with TTL in seconds
   * @param {string} key
   * @param {any} value
   * @param {number} [ttlSeconds]
   */
  set(key, value, ttlSeconds) {
    const ttl = typeof ttlSeconds === 'number' && ttlSeconds > 0 ? ttlSeconds : this.defaultTTL;
    const expiresAt = Date.now() + ttl * 1000;
    this.store.set(key, { value, expiresAt });
    return true;
  }

  /**
   * Get cache item by key
   * @param {string} key
   * @returns {any|null}
   */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      logger.debug(`Cache MISS for key: "${key}"`);
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.misses += 1;
      logger.debug(`Cache EXPIRED/MISS for key: "${key}"`);
      return null;
    }

    this.hits += 1;
    logger.debug(`Cache HIT for key: "${key}"`);
    return entry.value;
  }

  /**
   * Delete item by key
   * @param {string} key
   * @returns {boolean}
   */
  del(key) {
    return this.store.delete(key);
  }

  /**
   * Clear all items in cache
   */
  clear() {
    this.store.clear();
    this.hits = 0;
    this.misses = 0;
    logger.info('Cache cleared completely');
  }

  /**
   * Purge expired items
   */
  purgeExpired() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
      }
    }
  }

  /**
   * Return cache statistics
   */
  stats() {
    const totalRequests = this.hits + this.misses;
    const hitRate = totalRequests > 0 ? +((this.hits / totalRequests) * 100).toFixed(2) : 0;
    return {
      keys: this.store.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: `${hitRate}%`
    };
  }

  // Compatibility helpers
  getStats() {
    return {
      keys: this.store.size,
      hits: this.hits,
      misses: this.misses,
      ksize: 0,
      vsize: 0
    };
  }

  flushAll() {
    this.clear();
  }
}

const memoryCache = new InMemoryCache(60);

const set = (key, value, ttlSeconds) => memoryCache.set(key, value, ttlSeconds);
const get = (key) => memoryCache.get(key);
const del = (key) => memoryCache.del(key);
const clear = () => memoryCache.clear();
const stats = () => memoryCache.stats();

module.exports = {
  set,
  get,
  del,
  clear,
  stats,
  // Backwards compatibility aliases
  cache: memoryCache,
  getCache: get,
  setCache: set,
  delCache: del,
  flushCache: clear
};
