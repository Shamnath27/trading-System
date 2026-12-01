const jwt = require('jsonwebtoken');

/**
 * Extract token from Authorization header (Bearer) or cookies
 */
const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }
  if (req.cookies && (req.cookies.accessToken || req.cookies.jwt || req.cookies.token)) {
    return req.cookies.accessToken || req.cookies.jwt || req.cookies.token;
  }
  return null;
};

/**
 * Required authentication middleware
 * Attaches decoded user payload to req.user
 */
const authenticate = (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Authentication required. No access token provided in header or cookie.',
        details: null
      }
    });
  }

  const secret = process.env.JWT_ACCESS_SECRET || 'aitams_access_secret_super_long_key_2024_secure';

  try {
    const decoded = jwt.verify(token, secret);
    const userId = decoded.userId || decoded.id || decoded._id;

    req.user = {
      _id: userId,
      userId,
      id: userId,
      email: decoded.email,
      role: decoded.role || 'user',
      tokenVersion: decoded.tokenVersion
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Access token has expired',
          details: null
        }
      });
    }

    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or malformed access token',
        details: null
      }
    });
  }
};

/**
 * Optional authentication middleware
 * Populates req.user if a valid token exists, but doesn't block unauthenticated requests
 */
const optionalAuth = (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  const secret = process.env.JWT_ACCESS_SECRET || 'aitams_access_secret_super_long_key_2024_secure';
  jwt.verify(token, secret, (err, decoded) => {
    if (!err && decoded) {
      const userId = decoded.userId || decoded.id || decoded._id;
      req.user = {
        _id: userId,
        userId,
        id: userId,
        email: decoded.email,
        role: decoded.role || 'user',
        tokenVersion: decoded.tokenVersion
      };
    }
    next();
  });
};

/**
 * Role-based authorization middleware factory
 * @param {string|string[]} roles
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Authentication required prior to role verification',
          details: null
        }
      });
    }

    const allowed = Array.isArray(roles[0]) ? roles[0] : roles;
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Access denied: Requires one of [${allowed.join(', ')}] role`,
          details: null
        }
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  optionalAuth,
  requireRole,
  // Backwards compatibility aliases
  verifyToken: authenticate,
  requireAdmin: requireRole('admin')
};
