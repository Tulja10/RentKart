/**
 * Auth Controller
 * Handles signup, login, OTP flows.
 * Returns JWT tokens for authenticated sessions.
 */
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { success, error } = require('../utils/response');
const otpService = require('../services/otpService');

/**
 * Generate JWT token for a user
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * POST /api/auth/signup
 * Register a new user (buyer or seller)
 */
const signup = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return error(res, 'Validation failed', 400, { errors: errors.array() });
    }

    const { name, email, phone, password, startAsRole } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return error(res, 'Email already registered', 409);
    }

    // Create user
    const userData = {
      name,
      email,
      phone: phone || '',
      password,
      isSeller: startAsRole === 'seller',
      sellerProfile: {
        isRegistered: startAsRole === 'seller',
        verificationStatus: startAsRole === 'seller' ? 'pending' : 'pending',
        bankAccountLinked: false,
        totalEarnings: 0,
      },
    };

    const user = await User.create(userData);
    const token = generateToken(user._id);

    // Return user data matching frontend CurrentUser interface
    const safeUser = user.toSafeObject();

    return success(res, 'Account created successfully', {
      token,
      user: {
        id: safeUser._id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        location: safeUser.location,
        avatar: safeUser.avatar,
        isSeller: safeUser.isSeller,
        mode: startAsRole || 'buyer',
        trustScores: safeUser.trustScores,
        sellerProfile: safeUser.sellerProfile,
        emailVerified: safeUser.emailVerified,
        phoneVerified: safeUser.phoneVerified,
        createdAt: safeUser.createdAt,
      },
    }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * Login with email + password, returns JWT
 */
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return error(res, 'Validation failed', 400, { errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user with password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return error(res, 'Invalid email or password', 401);
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return error(res, 'Invalid email or password', 401);
    }

    const token = generateToken(user._id);
    const safeUser = user.toSafeObject();

    return success(res, 'Login successful', {
      token,
      user: {
        id: safeUser._id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        location: safeUser.location,
        avatar: safeUser.avatar,
        isSeller: safeUser.isSeller,
        mode: safeUser.isSeller ? 'seller' : 'buyer',
        trustScores: safeUser.trustScores,
        sellerProfile: safeUser.sellerProfile,
        emailVerified: safeUser.emailVerified,
        phoneVerified: safeUser.phoneVerified,
        createdAt: safeUser.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login/otp
 * Request OTP for phone-based login
 */
const requestLoginOTP = async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return error(res, 'Phone number is required', 400);
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return error(res, 'No account found with this phone number', 404);
    }

    await otpService.requestOTP(user._id, 'phone');

    return success(res, 'OTP sent to your phone number');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/verify-otp
 * Verify OTP and return JWT (for phone login or verification)
 */
const verifyOTP = async (req, res, next) => {
  try {
    const { phone, email, code, channel } = req.body;
    if (!code) {
      return error(res, 'OTP code is required', 400);
    }

    let user;
    if (phone) {
      user = await User.findOne({ phone });
    } else if (email) {
      user = await User.findOne({ email });
    }

    if (!user) {
      return error(res, 'User not found', 404);
    }

    await otpService.verifyOTP(user._id, code, channel || 'phone');

    const token = generateToken(user._id);
    const safeUser = user.toSafeObject();

    return success(res, 'OTP verified successfully', {
      token,
      user: {
        id: safeUser._id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        location: safeUser.location,
        avatar: safeUser.avatar,
        isSeller: safeUser.isSeller,
        mode: safeUser.isSeller ? 'seller' : 'buyer',
        trustScores: safeUser.trustScores,
        sellerProfile: safeUser.sellerProfile,
        emailVerified: safeUser.emailVerified,
        phoneVerified: safeUser.phoneVerified,
        createdAt: safeUser.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/verify-email
 * Request email verification OTP
 */
const requestEmailVerification = async (req, res, next) => {
  try {
    if (!req.user) {
      return error(res, 'Authentication required', 401);
    }

    await otpService.requestOTP(req.user._id, 'email');
    return success(res, 'Verification code sent to your email');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  signup,
  login,
  requestLoginOTP,
  verifyOTP,
  requestEmailVerification,
};
