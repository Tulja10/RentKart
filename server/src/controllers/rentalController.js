/**
 * Rental Controller
 * Manages the full rental lifecycle through FSM state transitions.
 * Includes physical handover (inspection) flow.
 */
const Rental = require('../models/Rental');
const Tool = require('../models/Tool');
const User = require('../models/User');
const { success, error } = require('../utils/response');
const { validateTransition, getDepositStatus, getRequiredActor } = require('../services/escrowService');
const { updateTrustScores } = require('../services/trustScoreService');
const notificationService = require('../services/notificationService');

/**
 * Helper: Populate rental with tool and user details
 */
const populateRental = (query) => {
  return query
    .populate({
      path: 'tool',
      populate: { path: 'owner', select: 'name avatar trustScores isSeller' },
    })
    .populate('buyer', 'name avatar trustScores isSeller phoneVerified totalRentals completedRentals damageReports createdAt')
    .populate('seller', 'name avatar trustScores isSeller');
};

/**
 * Helper: Format rental for frontend Rental interface
 */
const formatRental = (rental) => {
  const r = rental.toObject ? rental.toObject() : rental;
  const tool = r.tool || {};
  const buyer = r.buyer || {};

  return {
    id: r._id,
    tool: {
      id: tool._id,
      name: tool.name,
      description: tool.description,
      pricePerDay: tool.pricePerDay,
      deposit: tool.deposit,
      category: tool.category,
      images: tool.images,
      owner: tool.owner ? {
        id: tool.owner._id,
        name: tool.owner.name,
        avatar: tool.owner.avatar,
        trustScore: tool.owner.trustScores?.sellerScore || 0,
      } : {},
      location: tool.location,
      available: tool.available,
    },
    status: r.status,
    depositStatus: r.depositStatus,
    startDate: r.startDate,
    endDate: r.endDate,
    totalPrice: r.totalPrice,
    depositAmount: r.depositAmount,
    borrower: buyer._id ? {
      id: buyer._id,
      name: buyer.name,
      avatar: buyer.avatar,
      trustScore: buyer.trustScores?.buyerScore || 0,
      verified: buyer.phoneVerified || false,
      phoneVerified: buyer.phoneVerified || false,
      idVerified: false,
      isSeller: buyer.isSeller || false,
      totalRentals: buyer.totalRentals || 0,
      completedRentals: buyer.completedRentals || 0,
      damageReports: buyer.damageReports || 0,
      memberSince: buyer.createdAt ? new Date(buyer.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '',
    } : undefined,
    handoverConfirmed: r.handoverConfirmed,
    conditionNotes: r.conditionNotes,
    damageNotes: r.damageNotes,
    damageCost: r.damageCost,
    createdAt: r.createdAt,
  };
};

/**
 * GET /api/rentals/my-rentals
 * Buyer's rentals (active, pending, history)
 */
const getMyRentals = async (req, res, next) => {
  try {
    const rentals = await populateRental(
      Rental.find({ buyer: req.user._id }).sort({ createdAt: -1 })
    );

    return success(res, 'Your rentals fetched', rentals.map(formatRental));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/rentals/my-listings-rentals
 * Seller's rental orders (rentals on their tools)
 */
const getMyListingsRentals = async (req, res, next) => {
  try {
    const rentals = await populateRental(
      Rental.find({ seller: req.user._id }).sort({ createdAt: -1 })
    );

    return success(res, 'Your listing rentals fetched', rentals.map(formatRental));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/rentals/:id
 * Get a specific rental by ID
 */
const getRentalById = async (req, res, next) => {
  try {
    const rental = await populateRental(Rental.findById(req.params.id));
    
    if (!rental) {
      return error(res, 'Rental not found', 404);
    }

    // Security check: only borrower or seller can view
    if (rental.buyer.toString() !== req.user._id && rental.seller.toString() !== req.user._id) {
      return error(res, 'Unauthorized to view this rental', 403);
    }

    return success(res, 'Rental fetched', formatRental(rental));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/approve
 * Seller approves rental request → APPROVED
 */
const approveRental = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool').populate('buyer', 'name');
    if (!rental) return error(res, 'Rental not found', 404);

    // Only seller can approve
    if (rental.seller.toString() !== req.user._id.toString()) {
      return error(res, 'Only the tool owner can approve', 403);
    }

    validateTransition(rental.status, 'APPROVED');

    rental.status = 'APPROVED';
    rental.depositStatus = 'LOCKED';
    rental.approvedAt = new Date();
    await rental.save();

    // Notify buyer
    await notificationService.notifyRentalApproved(
      rental.buyer._id || rental.buyer,
      req.user.name,
      rental.tool.name,
      rental._id
    );

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Rental approved. Buyer can now inspect the tool.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/reject
 * Seller rejects rental request → REJECTED
 */
const rejectRental = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool').populate('buyer', 'name');
    if (!rental) return error(res, 'Rental not found', 404);

    if (rental.seller.toString() !== req.user._id.toString()) {
      return error(res, 'Only the tool owner can reject', 403);
    }

    validateTransition(rental.status, 'REJECTED');

    rental.status = 'REJECTED';
    rental.depositStatus = getDepositStatus('REJECTED');
    await rental.save();

    await notificationService.notifyRentalRejected(
      rental.buyer._id || rental.buyer,
      req.user.name,
      rental.tool.name,
      rental._id
    );

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Rental rejected', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/inspect
 * Buyer starts physical inspection → INSPECTION
 */
const startInspection = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool').populate('seller', 'name');
    if (!rental) return error(res, 'Rental not found', 404);

    if (rental.buyer.toString() !== req.user._id.toString()) {
      return error(res, 'Only the buyer can start inspection', 403);
    }

    validateTransition(rental.status, 'INSPECTION');

    rental.status = 'INSPECTION';
    rental.inspectionStartedAt = new Date();
    await rental.save();

    await notificationService.notifyInspectionStarted(
      rental.seller._id || rental.seller,
      req.user.name,
      rental.tool.name,
      rental._id
    );

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Inspection started. Please check the tool condition.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/accept-condition
 * Buyer accepts tool condition after inspection → BORROWED
 * Body: { conditionNotes?: string }
 */
const acceptCondition = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool').populate('seller', 'name');
    if (!rental) return error(res, 'Rental not found', 404);

    if (rental.buyer.toString() !== req.user._id.toString()) {
      return error(res, 'Only the buyer can accept condition', 403);
    }

    validateTransition(rental.status, 'BORROWED');

    rental.status = 'BORROWED';
    rental.handoverConfirmed = true;
    rental.conditionNotes = req.body.conditionNotes || '';
    rental.borrowedAt = new Date();
    await rental.save();

    // Increment tool bookings
    await Tool.findByIdAndUpdate(rental.tool._id, { $inc: { bookings: 1 } });

    await notificationService.notifyRentalBorrowed(
      rental.seller._id || rental.seller,
      req.user.name,
      rental.tool.name,
      rental._id
    );

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Tool accepted. Rental is now active. You are responsible for any damage.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/reject-condition
 * Buyer rejects tool condition after inspection → CANCELLED
 * Body: { reason?: string }
 */
const rejectCondition = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool');
    if (!rental) return error(res, 'Rental not found', 404);

    if (rental.buyer.toString() !== req.user._id.toString()) {
      return error(res, 'Only the buyer can reject condition', 403);
    }

    validateTransition(rental.status, 'CANCELLED');

    rental.status = 'CANCELLED';
    rental.depositStatus = getDepositStatus('CANCELLED');
    rental.conditionNotes = req.body.reason || 'Buyer rejected tool condition';
    await rental.save();

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Rental cancelled. Tool condition was not acceptable.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/return
 * Buyer marks tool as returned → RETURNED
 */
const returnTool = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool').populate('seller', 'name');
    if (!rental) return error(res, 'Rental not found', 404);

    if (rental.buyer.toString() !== req.user._id.toString()) {
      return error(res, 'Only the buyer can return the tool', 403);
    }

    validateTransition(rental.status, 'RETURNED');

    rental.status = 'RETURNED';
    rental.returnedAt = new Date();
    await rental.save();

    await notificationService.notifyRentalReturned(
      rental.seller._id || rental.seller,
      req.user.name,
      rental.tool.name,
      rental._id
    );

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Tool marked as returned. Waiting for seller confirmation.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/complete
 * Seller confirms tool is OK → COMPLETED, deposit released
 */
const completeRental = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool').populate('buyer', 'name');
    if (!rental) return error(res, 'Rental not found', 404);

    if (rental.seller.toString() !== req.user._id.toString()) {
      return error(res, 'Only the tool owner can complete the rental', 403);
    }

    validateTransition(rental.status, 'COMPLETED');

    rental.status = 'COMPLETED';
    rental.depositStatus = 'RELEASED';
    rental.completedAt = new Date();
    await rental.save();

    // Update seller earnings
    await User.findByIdAndUpdate(rental.seller, {
      $inc: { 'sellerProfile.totalEarnings': rental.totalPrice },
    });

    // Update trust scores for both parties
    await updateTrustScores(rental.buyer._id || rental.buyer);
    await updateTrustScores(rental.seller.toString());

    await notificationService.notifyRentalCompleted(
      rental.buyer._id || rental.buyer,
      rental.tool.name,
      rental._id
    );

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Rental completed. Deposit released to buyer.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/damage
 * Seller reports damage → DAMAGED, deposit deducted
 * Body: { damageNotes: string, damageCost: number }
 */
const reportDamage = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool').populate('buyer', 'name');
    if (!rental) return error(res, 'Rental not found', 404);

    if (rental.seller.toString() !== req.user._id.toString()) {
      return error(res, 'Only the tool owner can report damage', 403);
    }

    validateTransition(rental.status, 'DAMAGED');

    const { damageNotes, damageCost } = req.body;
    if (!damageNotes) {
      return error(res, 'Damage description is required', 400);
    }

    rental.status = 'DAMAGED';
    rental.depositStatus = 'DEDUCTED';
    rental.damageNotes = damageNotes;
    rental.damageCost = damageCost || 0;
    rental.completedAt = new Date();
    await rental.save();

    // Update trust scores
    await updateTrustScores(rental.buyer._id || rental.buyer);
    await updateTrustScores(rental.seller.toString());

    await notificationService.notifyDamageReported(
      rental.buyer._id || rental.buyer,
      rental.tool.name,
      damageCost || 0,
      rental._id
    );

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Damage reported. Deposit will be deducted for repairs.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/rentals/:id/dispute
 * Either party raises a dispute → DISPUTED
 * Body: { reason: string }
 */
const raiseDispute = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id).populate('tool');
    if (!rental) return error(res, 'Rental not found', 404);

    const userId = req.user._id.toString();
    const isBuyer = rental.buyer.toString() === userId;
    const isSeller = rental.seller.toString() === userId;

    if (!isBuyer && !isSeller) {
      return error(res, 'Only the buyer or seller can raise a dispute', 403);
    }

    validateTransition(rental.status, 'DISPUTED');

    const { reason } = req.body;
    if (!reason) {
      return error(res, 'Dispute reason is required', 400);
    }

    rental.status = 'DISPUTED';
    rental.disputeReason = reason;
    rental.disputeRaisedBy = req.user._id;
    await rental.save();

    const populated = await populateRental(Rental.findById(rental._id));
    return success(res, 'Dispute raised. Our team will review this.', formatRental(populated));
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyRentals,
  getMyListingsRentals,
  getRentalById,
  approveRental,
  rejectRental,
  startInspection,
  acceptCondition,
  rejectCondition,
  returnTool,
  completeRental,
  reportDamage,
  raiseDispute,
};
