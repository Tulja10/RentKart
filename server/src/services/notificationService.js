/**
 * Notification Service
 * Creates in-app notifications for rental events, approvals, reminders, etc.
 */
const Notification = require('../models/Notification');

/**
 * Create a notification for a user
 * @param {Object} options
 * @param {string} options.userId - Target user ID
 * @param {string} options.type - Notification type (from NOTIFICATION_TYPES)
 * @param {string} options.title - Short title
 * @param {string} options.message - Detailed message
 * @param {string} [options.relatedId] - Related resource ID (rental, request, etc.)
 * @param {string} [options.relatedModel] - Related model name
 */
const createNotification = async ({ userId, type, title, message, relatedId = null, relatedModel = null }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      relatedId,
      relatedModel,
    });
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    // Don't throw — notifications should not break the main flow
    return null;
  }
};

/**
 * Notify seller about a new rental request
 */
const notifyRentalRequested = async (sellerId, buyerName, toolName, rentalId) => {
  return createNotification({
    userId: sellerId,
    type: 'RENTAL_REQUESTED',
    title: 'New Rental Request',
    message: `${buyerName} wants to rent your "${toolName}".`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify buyer that rental was approved
 */
const notifyRentalApproved = async (buyerId, sellerName, toolName, rentalId) => {
  return createNotification({
    userId: buyerId,
    type: 'RENTAL_APPROVED',
    title: 'Rental Approved! 🎉',
    message: `${sellerName} approved your rental request for "${toolName}". Schedule an inspection to pick up the tool.`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify buyer that rental was rejected
 */
const notifyRentalRejected = async (buyerId, sellerName, toolName, rentalId) => {
  return createNotification({
    userId: buyerId,
    type: 'RENTAL_REJECTED',
    title: 'Rental Rejected',
    message: `${sellerName} rejected your rental request for "${toolName}".`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify seller that buyer started inspection
 */
const notifyInspectionStarted = async (sellerId, buyerName, toolName, rentalId) => {
  return createNotification({
    userId: sellerId,
    type: 'RENTAL_INSPECTION',
    title: 'Buyer Inspecting Tool',
    message: `${buyerName} is inspecting "${toolName}" before accepting.`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify seller that rental is active (buyer accepted condition)
 */
const notifyRentalBorrowed = async (sellerId, buyerName, toolName, rentalId) => {
  return createNotification({
    userId: sellerId,
    type: 'RENTAL_BORROWED',
    title: 'Rental Active',
    message: `${buyerName} accepted the condition and started renting "${toolName}".`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify seller that tool was returned
 */
const notifyRentalReturned = async (sellerId, buyerName, toolName, rentalId) => {
  return createNotification({
    userId: sellerId,
    type: 'RENTAL_RETURNED',
    title: 'Tool Returned',
    message: `${buyerName} has returned "${toolName}". Please inspect and confirm.`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify buyer that rental is completed
 */
const notifyRentalCompleted = async (buyerId, toolName, rentalId) => {
  return createNotification({
    userId: buyerId,
    type: 'RENTAL_COMPLETED',
    title: 'Rental Completed ✅',
    message: `Your rental for "${toolName}" is complete. Deposit will be released.`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify buyer that damage was reported
 */
const notifyDamageReported = async (buyerId, toolName, damageCost, rentalId) => {
  return createNotification({
    userId: buyerId,
    type: 'RENTAL_DAMAGED',
    title: 'Damage Reported ⚠️',
    message: `Seller reported damage on "${toolName}". Repair cost: ₹${damageCost}. Deposit will be adjusted.`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify about a return reminder
 */
const notifyReturnReminder = async (buyerId, toolName, endDate, rentalId) => {
  return createNotification({
    userId: buyerId,
    type: 'RETURN_REMINDER',
    title: 'Return Reminder 🔔',
    message: `Your rental for "${toolName}" ends on ${endDate}. Please return the tool on time.`,
    relatedId: rentalId,
    relatedModel: 'Rental',
  });
};

/**
 * Notify about trust score update
 */
const notifyTrustScoreUpdated = async (userId, newScore, role) => {
  return createNotification({
    userId,
    type: 'TRUST_SCORE_UPDATED',
    title: 'Trust Score Updated',
    message: `Your ${role} trust score has been updated to ${newScore}/100.`,
  });
};

/**
 * Notify seller about incoming request
 */
const notifyRequestReceived = async (sellerId, buyerName, toolName, requestId) => {
  return createNotification({
    userId: sellerId,
    type: 'REQUEST_RECEIVED',
    title: 'New Request',
    message: `${buyerName} sent a rental request for "${toolName}".`,
    relatedId: requestId,
    relatedModel: 'Request',
  });
};

module.exports = {
  createNotification,
  notifyRentalRequested,
  notifyRentalApproved,
  notifyRentalRejected,
  notifyInspectionStarted,
  notifyRentalBorrowed,
  notifyRentalReturned,
  notifyRentalCompleted,
  notifyDamageReported,
  notifyReturnReminder,
  notifyTrustScoreUpdated,
  notifyRequestReceived,
};
