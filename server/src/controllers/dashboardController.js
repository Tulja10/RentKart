/**
 * Dashboard Controller
 * Provides aggregated data for buyer and seller dashboards.
 * Aligned with frontend BuyerDashboard and SellerDashboard pages.
 */
const Rental = require('../models/Rental');
const Tool = require('../models/Tool');
const Request = require('../models/Request');
const Review = require('../models/Review');
const { success } = require('../utils/response');

/**
 * GET /api/dashboard/buyer
 * Buyer dashboard: active/pending/history rentals, stats
 */
const getBuyerDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Rental counts by status
    const activeRentals = await Rental.countDocuments({
      buyer: userId,
      status: { $in: ['BORROWED', 'INSPECTION'] },
    });

    const pendingRentals = await Rental.countDocuments({
      buyer: userId,
      status: { $in: ['REQUESTED', 'APPROVED'] },
    });

    const completedRentals = await Rental.countDocuments({
      buyer: userId,
      status: 'COMPLETED',
    });

    const totalRentals = await Rental.countDocuments({ buyer: userId });

    // Recent rentals (last 5)
    const recentRentals = await Rental.find({ buyer: userId })
      .populate({
        path: 'tool',
        select: 'name images pricePerDay category',
        populate: { path: 'owner', select: 'name avatar trustScores' },
      })
      .sort({ createdAt: -1 })
      .limit(5);

    // Total spent
    const spentAgg = await Rental.aggregate([
      { $match: { buyer: userId, status: { $in: ['COMPLETED', 'DAMAGED'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const totalSpent = spentAgg.length > 0 ? spentAgg[0].total : 0;

    return success(res, 'Buyer dashboard data', {
      stats: {
        activeRentals,
        pendingRentals,
        completedRentals,
        totalRentals,
        totalSpent,
        trustScore: req.user.trustScores.buyerScore,
      },
      recentRentals: recentRentals.map(r => ({
        id: r._id,
        toolName: r.tool?.name,
        toolImage: r.tool?.images?.[0],
        status: r.status,
        startDate: r.startDate,
        endDate: r.endDate,
        totalPrice: r.totalPrice,
      })),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/seller
 * Seller dashboard: earnings, listings, pending requests
 */
const getSellerDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Listing stats
    const totalListings = await Tool.countDocuments({ owner: userId });
    const activeListings = await Tool.countDocuments({ owner: userId, status: 'Active' });
    const pausedListings = await Tool.countDocuments({ owner: userId, status: 'Paused' });

    // Rental stats
    const activeRentals = await Rental.countDocuments({
      seller: userId,
      status: { $in: ['BORROWED', 'INSPECTION', 'APPROVED'] },
    });

    const pendingRequests = await Request.countDocuments({
      seller: userId,
      status: 'PENDING',
    });

    const completedRentals = await Rental.countDocuments({
      seller: userId,
      status: 'COMPLETED',
    });

    // Earnings
    const totalEarnings = req.user.sellerProfile.totalEarnings || 0;

    // Monthly earnings (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyEarnings = await Rental.aggregate([
      {
        $match: {
          seller: userId,
          status: { $in: ['COMPLETED', 'DAMAGED'] },
          completedAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$completedAt' },
            month: { $month: '$completedAt' },
          },
          earnings: { $sum: '$totalPrice' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Recent orders
    const recentOrders = await Rental.find({ seller: userId })
      .populate('tool', 'name images')
      .populate('buyer', 'name avatar trustScores')
      .sort({ createdAt: -1 })
      .limit(5);

    return success(res, 'Seller dashboard data', {
      stats: {
        totalListings,
        activeListings,
        pausedListings,
        activeRentals,
        pendingRequests,
        completedRentals,
        totalEarnings,
        trustScore: req.user.trustScores.sellerScore,
      },
      monthlyEarnings: monthlyEarnings.map(m => ({
        month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
        earnings: m.earnings,
        rentals: m.count,
      })),
      recentOrders: recentOrders.map(r => ({
        id: r._id,
        toolName: r.tool?.name,
        toolImage: r.tool?.images?.[0],
        buyerName: r.buyer?.name,
        status: r.status,
        totalPrice: r.totalPrice,
        startDate: r.startDate,
        endDate: r.endDate,
      })),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/seller/analytics
 * Tool-level analytics for a seller
 */
const getSellerAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const tools = await Tool.find({ owner: userId });

    const analytics = tools.map(t => ({
      toolId: t._id,
      toolName: t.name,
      views: t.views,
      bookings: t.bookings,
      conversionRate: t.views > 0 ? Math.round((t.bookings / t.views) * 100 * 100) / 100 : 0,
      revenue: 0, // Will be calculated below
    }));

    // Calculate revenue per tool
    for (const item of analytics) {
      const revenueAgg = await Rental.aggregate([
        {
          $match: {
            tool: item.toolId,
            seller: userId,
            status: { $in: ['COMPLETED', 'DAMAGED'] },
          },
        },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]);
      item.revenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;
    }

    return success(res, 'Seller analytics fetched', analytics);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/seller/earnings
 * Earnings breakdown with transactions
 */
const getSellerEarnings = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const transactions = await Rental.find({
      seller: userId,
      status: { $in: ['COMPLETED', 'DAMAGED'] },
    })
      .populate('tool', 'name images')
      .populate('buyer', 'name')
      .sort({ completedAt: -1 });

    const formatted = transactions.map(t => ({
      id: t._id,
      sellerId: t.seller,
      toolId: t.tool?._id,
      toolName: t.tool?.name,
      buyerId: t.buyer?._id,
      buyerName: t.buyer?.name,
      rentalStartDate: t.startDate,
      rentalEndDate: t.endDate,
      rentalAmount: t.totalPrice,
      depositAmount: t.depositAmount,
      depositRefunded: t.depositStatus === 'RELEASED',
      status: t.status === 'COMPLETED' ? 'PAID' : 'PENDING',
      createdAt: t.createdAt,
      paidAt: t.completedAt,
    }));

    const totalEarnings = formatted.reduce((sum, t) => sum + t.rentalAmount, 0);

    return success(res, 'Earnings fetched', {
      totalEarnings,
      transactions: formatted,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getBuyerDashboard,
  getSellerDashboard,
  getSellerAnalytics,
  getSellerEarnings,
};
