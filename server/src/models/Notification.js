/**
 * Notification Model
 * In-app notifications triggered by rental events, approvals, reminders, etc.
 */
const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'RENTAL_REQUESTED',
  'RENTAL_APPROVED',
  'RENTAL_REJECTED',
  'RENTAL_INSPECTION',
  'RENTAL_BORROWED',
  'RENTAL_RETURNED',
  'RENTAL_COMPLETED',
  'RENTAL_DAMAGED',
  'RENTAL_DISPUTED',
  'REQUEST_RECEIVED',
  'REQUEST_ACCEPTED',
  'REQUEST_REJECTED',
  'RETURN_REMINDER',
  'TRUST_SCORE_UPDATED',
  'GENERAL',
];

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: NOTIFICATION_TYPES,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  // Optional reference to the related resource
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },
  relatedModel: {
    type: String,
    enum: ['Rental', 'Request', 'Tool', 'Review', null],
    default: null,
  },
  read: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Indexes
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES;
