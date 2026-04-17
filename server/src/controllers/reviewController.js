/**
 * Review Controller
 * Submit and retrieve reviews for rentals and tools.
 * Triggers trust score recalculation.
 */
const Review = require('../models/Review');
const Rental = require('../models/Rental');
const { success, error } = require('../utils/response');
const { validationResult } = require('express-validator');
const { updateTrustScores } = require('../services/trustScoreService');

/**
 * POST /api/reviews/rental/:rentalId
 * Submit a review after rental completion
 */
const createRentalReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return error(res, 'Validation failed', 400, { errors: errors.array() });
    }

    const { rentalId } = req.params;
    const { rating, comment } = req.body;

    // Find the rental
    const rental = await Rental.findById(rentalId).populate('tool');
    if (!rental) {
      return error(res, 'Rental not found', 404);
    }

    // Only completed or damaged rentals can be reviewed
    if (!['COMPLETED', 'DAMAGED'].includes(rental.status)) {
      return error(res, 'You can only review completed rentals', 400);
    }

    // Determine reviewer and reviewee
    const userId = req.user._id.toString();
    const isBuyer = rental.buyer.toString() === userId;
    const isSeller = rental.seller.toString() === userId;

    if (!isBuyer && !isSeller) {
      return error(res, 'Only the buyer or seller can review this rental', 403);
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({ rental: rentalId, reviewer: req.user._id });
    if (existingReview) {
      return error(res, 'You have already reviewed this rental', 400);
    }

    const reviewee = isBuyer ? rental.seller : rental.buyer;

    const review = await Review.create({
      rental: rentalId,
      tool: rental.tool._id,
      reviewer: req.user._id,
      reviewee,
      rating,
      comment: comment || '',
      type: 'rental',
    });

    // Update trust scores for the reviewee
    await updateTrustScores(reviewee.toString());

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name avatar')
      .populate('reviewee', 'name avatar');

    return success(res, 'Review submitted successfully', {
      id: populated._id,
      rentalId: populated.rental,
      rating: populated.rating,
      comment: populated.comment,
      reviewerName: populated.reviewer.name,
      createdAt: populated.createdAt,
    }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/reviews/tool/:toolId
 * Get all reviews for a specific tool
 */
const getToolReviews = async (req, res, next) => {
  try {
    const { toolId } = req.params;

    const reviews = await Review.find({ tool: toolId })
      .populate('reviewer', 'name avatar')
      .sort({ createdAt: -1 });

    const formatted = reviews.map(r => ({
      id: r._id,
      toolId: r.tool,
      reviewerName: r.reviewer?.name || 'Anonymous',
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
    }));

    return success(res, 'Tool reviews fetched', formatted);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createRentalReview,
  getToolReviews,
};
