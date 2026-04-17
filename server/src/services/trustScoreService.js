/**
 * Trust Score Service
 * Calculates weighted trust scores for buyers and sellers.
 * 
 * Weights:
 *   - Return behavior   : 35% (on-time returns ratio)
 *   - Item condition     : 30% (no-damage ratio)
 *   - Ratings            : 20% (average rating → 0-100 scale)
 *   - Completion rate    : 15% (completed / total rentals)
 * 
 * Auto-updated on: rental completion, damage report, new rating, dispute resolution.
 */
const Rental = require('../models/Rental');
const Review = require('../models/Review');
const User = require('../models/User');

const WEIGHTS = {
  returnBehavior: 0.35,
  itemCondition: 0.30,
  ratings: 0.20,
  completionRate: 0.15,
};

/**
 * Calculate buyer trust score
 * Based on: on-time returns, no damage, ratings from sellers, completion rate
 * @param {string} userId
 * @returns {number} score 0-100
 */
const calculateBuyerScore = async (userId) => {
  // Get all rentals where user was the buyer
  const rentals = await Rental.find({ buyer: userId, status: { $in: ['COMPLETED', 'DAMAGED', 'RETURNED'] } });

  if (rentals.length === 0) return 50; // Default score for new users

  const totalRentals = rentals.length;
  const completedRentals = rentals.filter(r => r.status === 'COMPLETED').length;
  const damagedRentals = rentals.filter(r => r.status === 'DAMAGED').length;

  // On-time returns: completed rentals where returnedAt <= endDate
  const onTimeReturns = rentals.filter(r => {
    if (r.status !== 'COMPLETED' && r.status !== 'RETURNED') return false;
    if (!r.returnedAt || !r.endDate) return false;
    return new Date(r.returnedAt) <= new Date(r.endDate);
  }).length;

  // 1. Return behavior (35%) — ratio of on-time returns
  const returnScore = totalRentals > 0 ? (onTimeReturns / totalRentals) * 100 : 50;

  // 2. Item condition (30%) — ratio of no-damage returns
  const noDamageRatio = totalRentals > 0 ? ((totalRentals - damagedRentals) / totalRentals) * 100 : 50;

  // 3. Ratings (20%) — average rating received as buyer (from sellers)
  const reviews = await Review.find({ reviewee: userId, type: 'rental' });
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 20 // Convert 1-5 → 0-100
    : 50;

  // 4. Completion rate (15%)
  const completionRate = totalRentals > 0 ? (completedRentals / totalRentals) * 100 : 50;

  // Weighted total
  const score = Math.round(
    returnScore * WEIGHTS.returnBehavior +
    noDamageRatio * WEIGHTS.itemCondition +
    avgRating * WEIGHTS.ratings +
    completionRate * WEIGHTS.completionRate
  );

  return Math.min(100, Math.max(0, score));
};

/**
 * Calculate seller trust score
 * Based on: tool condition (from buyer reviews), ratings, completion, response behavior
 * @param {string} userId
 * @returns {number} score 0-100
 */
const calculateSellerScore = async (userId) => {
  // Get all rentals where user was the seller
  const rentals = await Rental.find({ seller: userId, status: { $in: ['COMPLETED', 'DAMAGED', 'RETURNED'] } });

  if (rentals.length === 0) return 50; // Default score for new sellers

  const totalRentals = rentals.length;
  const completedRentals = rentals.filter(r => r.status === 'COMPLETED').length;
  const disputedRentals = await Rental.countDocuments({ seller: userId, status: 'DISPUTED' });

  // 1. Return behavior (35%) — how well the seller manages returns (no disputes)
  const noDisputeRatio = totalRentals > 0 ? ((totalRentals - disputedRentals) / totalRentals) * 100 : 50;

  // 2. Item condition (30%) — tools were in good condition (from buyer reviews)
  const reviews = await Review.find({ reviewee: userId, type: 'rental' });
  const conditionScore = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 20
    : 50;

  // 3. Ratings (20%) — average rating from buyers
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 20
    : 50;

  // 4. Completion rate (15%)
  const completionRate = totalRentals > 0 ? (completedRentals / totalRentals) * 100 : 50;

  const score = Math.round(
    noDisputeRatio * WEIGHTS.returnBehavior +
    conditionScore * WEIGHTS.itemCondition +
    avgRating * WEIGHTS.ratings +
    completionRate * WEIGHTS.completionRate
  );

  return Math.min(100, Math.max(0, score));
};

/**
 * Recalculate and update trust scores for a user
 * Called after key events: completion, damage, rating, dispute
 * @param {string} userId
 */
const updateTrustScores = async (userId) => {
  const buyerScore = await calculateBuyerScore(userId);
  const sellerScore = await calculateSellerScore(userId);

  await User.findByIdAndUpdate(userId, {
    'trustScores.buyerScore': buyerScore,
    'trustScores.sellerScore': sellerScore,
  });

  // Also update denormalized stats
  const totalBuyerRentals = await Rental.countDocuments({ buyer: userId });
  const completedBuyerRentals = await Rental.countDocuments({ buyer: userId, status: 'COMPLETED' });
  const totalSellerRentals = await Rental.countDocuments({ seller: userId });
  const completedSellerRentals = await Rental.countDocuments({ seller: userId, status: 'COMPLETED' });
  const damageCount = await Rental.countDocuments({
    $or: [{ buyer: userId }, { seller: userId }],
    status: 'DAMAGED',
  });

  await User.findByIdAndUpdate(userId, {
    totalRentals: totalBuyerRentals + totalSellerRentals,
    completedRentals: completedBuyerRentals + completedSellerRentals,
    damageReports: damageCount,
  });

  return { buyerScore, sellerScore };
};

module.exports = {
  calculateBuyerScore,
  calculateSellerScore,
  updateTrustScores,
  WEIGHTS,
};
