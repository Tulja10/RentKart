/**
 * Request Model
 * Represents a rental request / negotiated offer from buyer to seller.
 * Aligned with frontend Request + NegotiatedOffer interfaces.
 */
const mongoose = require('mongoose');

const REQUEST_STATUSES = ['PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CANCELLED'];

const requestSchema = new mongoose.Schema({
  tool: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tool',
    required: true,
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  proposedPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  message: {
    type: String,
    default: '',
    maxlength: 500,
  },
  status: {
    type: String,
    enum: REQUEST_STATUSES,
    default: 'PENDING',
  },
  expiresAt: {
    type: Date,
    required: true,
  },
}, {
  timestamps: true, // createdAt, updatedAt
});

// Indexes
requestSchema.index({ buyer: 1, status: 1 });
requestSchema.index({ seller: 1, status: 1 });
requestSchema.index({ tool: 1 });
requestSchema.index({ expiresAt: 1 }); // For TTL / expiry checks

module.exports = mongoose.model('Request', requestSchema);
module.exports.REQUEST_STATUSES = REQUEST_STATUSES;
