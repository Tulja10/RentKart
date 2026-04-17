/**
 * Review Routes
 * POST /api/reviews/rental/:rentalId — Submit rental review
 * GET  /api/reviews/tool/:toolId     — Get tool reviews (public)
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createReviewValidator } = require('../utils/validators');
const {
  createRentalReview,
  getToolReviews,
} = require('../controllers/reviewController');

// Public
router.get('/tool/:toolId', getToolReviews);

// Protected
router.post('/rental/:rentalId', auth, createReviewValidator, createRentalReview);

module.exports = router;
