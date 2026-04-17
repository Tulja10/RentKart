/**
 * Review Model
 * Covers both rental reviews (RentalRating) and product reviews (ProductReview).
 * Aligned with frontend RentalRating + ProductReview interfaces.
 */
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  // The rental this review is for (optional — product reviews may not have one)
  rental: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Rental',
    default: null,
  },
  // The tool being reviewed
  tool: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tool',
    required: true,
  },
  // Who wrote the review
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // Who is being reviewed (the other party)
  reviewee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    default: '',
    maxlength: 1000,
  },
  // Type: 'rental' (after rental completion) or 'product' (tool review)
  type: {
    type: String,
    enum: ['rental', 'product'],
    default: 'rental',
  },
}, {
  timestamps: true,
});

// Indexes
reviewSchema.index({ tool: 1 });
reviewSchema.index({ rental: 1 });
reviewSchema.index({ reviewer: 1 });
reviewSchema.index({ reviewee: 1 });

module.exports = mongoose.model('Review', reviewSchema);
