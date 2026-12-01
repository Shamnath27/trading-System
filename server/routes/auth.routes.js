const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const argon2 = require('argon2');

const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const AuditLog = require('../models/AuditLog');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// Validation Schemas
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').trim(),
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required')
});

const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Current password is required').optional(),
  currentPassword: z.string().min(1, 'Current password is required').optional(),
  newPassword: z.string().min(8, 'New password must be at least 8 characters')
}).refine((data) => data.oldPassword || data.currentPassword, {
  message: 'Current password is required',
  path: ['oldPassword']
});

/**
 * Token Generation Helper
 * generateTokens(user) -> { accessToken, refreshToken }
 */
const generateTokens = (user) => {
  const accessSecret = process.env.JWT_ACCESS_SECRET || 'aitams_access_secret_super_long_key_2024_secure';
  const refreshSecret = process.env.JWT_REFRESH_SECRET || 'aitams_refresh_secret_super_long_key_2024_secure';
  const accessExpires = process.env.JWT_ACCESS_EXPIRES || '15m';
  const refreshExpires = process.env.JWT_REFRESH_EXPIRES || '7d';

  const accessToken = jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion
    },
    accessSecret,
    { expiresIn: accessExpires }
  );

  const refreshToken = jwt.sign(
    {
      userId: user._id.toString(),
      tokenVersion: user.tokenVersion
    },
    refreshSecret,
    { expiresIn: refreshExpires }
  );

  return { accessToken, refreshToken };
};

const refreshCookieOptions = {
  httpOnly: true,
  // In production (Vercel ↔ Render = cross-origin), use secure + sameSite: 'none'
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user & create default ₹100,000 cash portfolio
 */
router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists',
        error: {
          code: 'EMAIL_ALREADY_EXISTS',
          message: 'An account with this email address already exists'
        }
      });
    }

    // Hash password with Argon2
    const passwordHash = await argon2.hash(password);

    const user = new User({
      name,
      email,
      passwordHash,
      role: 'user',
      preferences: {
        theme: 'dark',
        defaultCurrency: 'INR',
        language: 'en'
      }
    });

    await user.save();

    // Create default paper portfolio (₹100,000 cash)
    const portfolio = await Portfolio.create({
      owner: user._id,
      name: 'Default Portfolio',
      description: 'Primary paper trading portfolio',
      cashBalance: 100000,
      currency: 'INR',
      isDefault: true
    });

    const { accessToken, refreshToken } = generateTokens(user);

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.cookie('refreshToken', refreshToken, refreshCookieOptions);

    await AuditLog.create({
      actor: user._id,
      event: 'USER_REGISTERED',
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || '',
      severity: 'info',
      metadata: { email: user.email, defaultPortfolioId: portfolio._id }
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      accessToken,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferences: user.preferences
      },
      defaultPortfolioId: portfolio._id
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user and return tokens
 */
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        }
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Please contact support.',
        error: {
          code: 'ACCOUNT_DEACTIVATED',
          message: 'Account is deactivated'
        }
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        }
      });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.cookie('refreshToken', refreshToken, refreshCookieOptions);

    await AuditLog.create({
      actor: user._id,
      event: 'USER_LOGIN',
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || '',
      severity: 'info',
      metadata: { email: user.email }
    });

    res.json({
      success: true,
      message: 'Login successful',
      accessToken,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferences: user.preferences,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Clear refresh cookie & invalidate token
 */
router.post('/logout', async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
      await User.findOneAndUpdate({ refreshToken }, { refreshToken: null });
    }

    res.clearCookie('refreshToken', refreshCookieOptions);

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Issue new access token from refresh token cookie
 */
router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token not found in cookie',
        error: {
          code: 'REFRESH_TOKEN_REQUIRED',
          message: 'Refresh token not provided'
        }
      });
    }

    const refreshSecret = process.env.JWT_REFRESH_SECRET || 'aitams_refresh_secret_super_long_key_2024_secure';
    let decoded;

    try {
      decoded = jwt.verify(token, refreshSecret);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
        error: {
          code: 'INVALID_REFRESH_TOKEN',
          message: 'Invalid or expired refresh token'
        }
      });
    }

    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or deactivated'
      });
    }

    if (user.tokenVersion !== decoded.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token has been revoked. Please log in again.'
      });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    user.refreshToken = newRefreshToken;
    await user.save();

    res.cookie('refreshToken', newRefreshToken, refreshCookieOptions);

    res.json({
      success: true,
      accessToken
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get currently authenticated user
 */
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        preferences: user.preferences,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change user password & invalidate previous sessions
 */
router.post('/change-password', authenticate, validate(changePasswordSchema), async (req, res, next) => {
  try {
    const currentPass = req.body.oldPassword || req.body.currentPassword;
    const { newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isMatch = await user.comparePassword(currentPass);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect current password'
      });
    }

    user.passwordHash = await argon2.hash(newPassword);
    user.tokenVersion += 1; // Invalidate all existing refresh tokens
    user.refreshToken = null;
    await user.save();

    res.clearCookie('refreshToken', refreshCookieOptions);

    await AuditLog.create({
      actor: user._id,
      event: 'PASSWORD_CHANGED',
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'] || '',
      severity: 'info',
      metadata: { email: user.email }
    });

    res.json({
      success: true,
      message: 'Password changed successfully. All previous sessions have been invalidated.'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
module.exports.generateTokens = generateTokens;
