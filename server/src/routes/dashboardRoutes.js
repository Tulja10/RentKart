/**
 * Dashboard Routes
 * GET /api/dashboard/buyer            — Buyer dashboard
 * GET /api/dashboard/seller           — Seller dashboard
 * GET /api/dashboard/seller/analytics — Tool-level analytics
 * GET /api/dashboard/seller/earnings  — Earnings breakdown
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireSeller } = require('../middleware/rbac');
const {
  getBuyerDashboard,
  getSellerDashboard,
  getSellerAnalytics,
  getSellerEarnings,
} = require('../controllers/dashboardController');

router.use(auth);

router.get('/buyer', getBuyerDashboard);
router.get('/seller', requireSeller, getSellerDashboard);
router.get('/seller/analytics', requireSeller, getSellerAnalytics);
router.get('/seller/earnings', requireSeller, getSellerEarnings);

module.exports = router;
