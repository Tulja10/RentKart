/**
 * User Routes
 * GET    /api/user/me             — Get current user
 * PUT    /api/user/me             — Update profile
 * PUT    /api/user/switch-mode    — Switch buyer/seller mode
 * POST   /api/user/register-seller — Register as seller
 * POST   /api/user/kyc-upload     — Upload KYC document
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getMe,
  updateMe,
  switchMode,
  registerSeller,
  kycUpload,
} = require('../controllers/userController');

// All user routes require auth
router.use(auth);

router.get('/me', getMe);
router.put('/me', updateMe);
router.put('/switch-mode', switchMode);
router.post('/register-seller', registerSeller);
router.post('/kyc-upload', kycUpload);

module.exports = router;
