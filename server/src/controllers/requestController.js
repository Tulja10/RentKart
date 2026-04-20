/**
 * Request Controller
 * Handles rental request creation, approval/rejection, and listing.
 * When accepted, creates a Rental record.
 */
const Request = require('../models/Request');
const Rental = require('../models/Rental');
const Tool = require('../models/Tool');
const { success, error } = require('../utils/response');
const { validationResult } = require('express-validator');
const notificationService = require('../services/notificationService');

/**
 * POST /api/requests
 * Buyer creates a rental request
 */
const createRequest = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return error(res, 'Validation failed', 400, { errors: errors.array() });
    }

    const { toolId, proposedPrice, startDate, endDate, message } = req.body;

    // Validate tool exists
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(toolId)) {
      return error(res, 'Tool not found or invalid tool id', 404);
    }
    const tool = await Tool.findById(toolId).populate('owner', 'name');
    if (!tool) {
      return error(res, 'Tool not found', 404);
    }

    // Can't request your own tool
    if (tool.owner._id.toString() === req.user._id.toString()) {
      return error(res, 'You cannot request your own tool', 400);
    }

    // Check availability
    if (!tool.available || tool.status !== 'Active') {
      return error(res, 'This tool is not available for rental', 400);
    }
    
    // Check if dates conflict with unavailable dates
    const startObj = new Date(startDate);
    startObj.setUTCHours(0,0,0,0);
    const endObj = new Date(endDate);
    endObj.setUTCHours(23,59,59,999);
    
    if (tool.unavailableDates && tool.unavailableDates.length > 0) {
      const isBlocked = tool.unavailableDates.some(blockedStr => {
         const bDateStr = blockedStr.split('T')[0];
         const sDateStr = startDate.split('T')[0];
         const eDateStr = endDate.split('T')[0];
         return bDateStr >= sDateStr && bDateStr <= eDateStr;
      });
      if (isBlocked) {
        return error(res, 'Selected dates are blocked by the owner', 400);
      }
    }

    // Set expiry to 24 hours from now
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const request = await Request.create({
      tool: toolId,
      buyer: req.user._id,
      seller: tool.owner._id,
      proposedPrice,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      message: message || '',
      expiresAt,
    });

    // Notify seller
    await notificationService.notifyRequestReceived(
      tool.owner._id,
      req.user.name,
      tool.name,
      request._id
    );

    const populated = await Request.findById(request._id)
      .populate('tool', 'name images pricePerDay')
      .populate('buyer', 'name avatar trustScores')
      .populate('seller', 'name avatar trustScores');

    return success(res, 'Rental request sent successfully', formatRequest(populated), 201);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/requests/sent
 * Buyer's sent requests
 */
const getSentRequests = async (req, res, next) => {
  try {
    // Auto-expire old requests
    await Request.updateMany(
      { status: 'PENDING', expiresAt: { $lt: new Date() } },
      { status: 'EXPIRED' }
    );

    const requests = await Request.find({ buyer: req.user._id })
      .populate('tool', 'name images pricePerDay')
      .populate('seller', 'name avatar trustScores')
      .sort({ createdAt: -1 });

    return success(res, 'Sent requests fetched', requests.map(formatRequest));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/requests/received
 * Seller's incoming requests
 */
const getReceivedRequests = async (req, res, next) => {
  try {
    // Auto-expire old requests
    await Request.updateMany(
      { status: 'PENDING', expiresAt: { $lt: new Date() } },
      { status: 'EXPIRED' }
    );

    const requests = await Request.find({ seller: req.user._id })
      .populate('tool', 'name images pricePerDay')
      .populate('buyer', 'name avatar trustScores phoneVerified totalRentals completedRentals damageReports createdAt')
      .sort({ createdAt: -1 });

    return success(res, 'Incoming requests fetched', requests.map(formatRequest));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/requests/:id/accept
 * Seller accepts a request → creates a Rental record
 */
const acceptRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('tool')
      .populate('buyer', 'name');

    if (!request) return error(res, 'Request not found', 404);

    if (request.seller.toString() !== req.user._id.toString()) {
      return error(res, 'Only the tool owner can accept requests', 403);
    }

    if (request.status !== 'PENDING') {
      return error(res, `Cannot accept a ${request.status.toLowerCase()} request`, 400);
    }

    // Check expiry
    if (new Date() > new Date(request.expiresAt)) {
      request.status = 'EXPIRED';
      await request.save();
      return error(res, 'This request has expired', 400);
    }

    // Update request status
    request.status = 'ACCEPTED';
    await request.save();

    // Calculate total price
    const days = Math.ceil(
      (new Date(request.endDate) - new Date(request.startDate)) / (1000 * 60 * 60 * 24)
    );
    const totalPrice = days * request.proposedPrice;

    // Create a Rental record
    const rental = await Rental.create({
      tool: request.tool._id,
      buyer: request.buyer._id || request.buyer,
      seller: req.user._id,
      status: 'REQUESTED', // Start at REQUESTED, will transition to APPROVED
      depositStatus: 'LOCKED',
      startDate: request.startDate,
      endDate: request.endDate,
      totalPrice,
      depositAmount: request.tool.deposit,
    });

    // Immediately transition to APPROVED since seller already accepted
    rental.status = 'APPROVED';
    rental.approvedAt = new Date();
    await rental.save();

    // Notify buyer
    await notificationService.notifyRentalApproved(
      request.buyer._id || request.buyer,
      req.user.name,
      request.tool.name,
      rental._id
    );

    return success(res, 'Request accepted. Rental created. Buyer can now schedule inspection.', {
      request: formatRequest(request),
      rentalId: rental._id,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/requests/:id/reject
 * Seller rejects a request
 */
const rejectRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return error(res, 'Request not found', 404);

    if (request.seller.toString() !== req.user._id.toString()) {
      return error(res, 'Only the tool owner can reject requests', 403);
    }

    if (request.status !== 'PENDING') {
      return error(res, `Cannot reject a ${request.status.toLowerCase()} request`, 400);
    }

    request.status = 'REJECTED';
    await request.save();

    return success(res, 'Request rejected', formatRequest(request));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/requests/:id/cancel
 * Buyer cancels their own request
 */
const cancelRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return error(res, 'Request not found', 404);

    if (request.buyer.toString() !== req.user._id.toString()) {
      return error(res, 'You can only cancel your own requests', 403);
    }

    if (request.status !== 'PENDING') {
      return error(res, `Cannot cancel a ${request.status.toLowerCase()} request`, 400);
    }

    request.status = 'CANCELLED';
    await request.save();

    return success(res, 'Request cancelled', formatRequest(request));
  } catch (err) {
    next(err);
  }
};

// ---- Helper: Format request for frontend ----
function formatRequest(req) {
  const r = req.toObject ? req.toObject() : req;
  const tool = r.tool || {};
  const buyer = r.buyer || {};
  const seller = r.seller || {};

  return {
    _id: r._id,
    id: r._id,
    tool: {
      _id: tool._id || r.tool,
      name: tool.name || 'Unknown Tool',
      images: tool.images || [],
      pricePerDay: tool.pricePerDay || 0,
      owner: {
        _id: seller._id || r.seller,
        name: seller.name || '',
        trustScores: seller.trustScores || { sellerScore: 0 },
      },
    },
    buyer: {
      _id: buyer._id || r.buyer,
      name: buyer.name || 'Unknown',
      avatar: buyer.avatar || '',
      trustScores: buyer.trustScores || { buyerScore: 0 },
      phoneVerified: buyer.phoneVerified || false,
      totalRentals: buyer.totalRentals || 0,
      completedRentals: buyer.completedRentals || 0,
      damageReports: buyer.damageReports || 0,
      createdAt: buyer.createdAt,
    },
    proposedPrice: r.proposedPrice,
    startDate: r.startDate ? r.startDate.toISOString() : '',
    endDate: r.endDate ? r.endDate.toISOString() : '',
    message: r.message,
    status: r.status,
    createdAt: r.createdAt ? r.createdAt.toISOString() : '',
    updatedAt: r.updatedAt,
    expiresAt: r.expiresAt,
  };
}

module.exports = {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
};
