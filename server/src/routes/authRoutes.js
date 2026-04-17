/**
 * Auth Routes
 * POST /api/auth/signup     — Register new user
 * POST /api/auth/login      — Login with email + password
 * POST /api/auth/login/otp  — Request OTP for phone login
 * POST /api/auth/verify-otp — Verify OTP
 * POST /api/auth/verify-email — Request email verification (requires auth)
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { signupValidator, loginValidator } = require('../utils/validators');
const {
  signup,
  login,
  requestLoginOTP,
  verifyOTP,
  requestEmailVerification,
} = require('../controllers/authController');

router.post('/signup', signupValidator, signup);
router.post('/login', loginValidator, login);
router.post('/login/otp', requestLoginOTP);
router.post('/verify-otp', verifyOTP);
router.post('/verify-email', auth, requestEmailVerification);

module.exports = router;
