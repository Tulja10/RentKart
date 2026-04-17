/**
 * Rental Model
 * Tracks the full rental lifecycle with FSM states.
 * Includes physical handover / inspection flow.
 * 
 * FSM States:
 *   REQUESTED → APPROVED → INSPECTION → BORROWED → RETURNED → COMPLETED
 *   At any active state → DAMAGED or DISPUTED
 *   INSPECTION → CANCELLED (buyer rejects condition)
 *   REQUESTED → REJECTED (seller rejects)
 */
const mongoose = require('mongoose');

const RENTAL_STATUSES = [
  'REQUESTED',   // Buyer requested, awaiting seller
  'APPROVED',    // Seller approved, awaiting physical handover
  'INSPECTION',  // Buyer is inspecting tool offline
  'BORROWED',    // Buyer accepted condition, rental active
  'RETURNED',    // Buyer returned tool, awaiting seller confirmation
  'COMPLETED',   // Seller confirmed OK, deposit released
  'DAMAGED',     // Seller reported damage, deposit deducted
  'DISPUTED',    // Either party raised a dispute
  'REJECTED',    // Seller rejected the request
  'CANCELLED',   // Buyer cancelled (e.g., rejected condition at inspection)
];

const DEPOSIT_STATUSES = ['LOCKED', 'DEDUCTED', 'RELEASED'];

const rentalSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: RENTAL_STATUSES,
    default: 'REQUESTED',
  },
  depositStatus: {
    type: String,
    enum: DEPOSIT_STATUSES,
    default: 'LOCKED',
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  depositAmount: {
    type: Number,
    required: true,
    min: 0,
  },

  // ---- Physical Handover ----
  handoverConfirmed: {
    type: Boolean,
    default: false,
  },
  // Buyer's condition notes when accepting tool
  conditionNotes: {
    type: String,
    default: '',
  },

  // ---- Damage Reporting ----
  damageNotes: {
    type: String,
    default: '',
  },
  damageCost: {
    type: Number,
    default: 0,
  },

  // ---- Dispute ----
  disputeReason: {
    type: String,
    default: '',
  },
  disputeRaisedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },

  // ---- Timestamps for lifecycle tracking ----
  approvedAt: { type: Date, default: null },
  inspectionStartedAt: { type: Date, default: null },
  borrowedAt: { type: Date, default: null },
  returnedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },

}, {
  timestamps: true,
});

// Indexes
rentalSchema.index({ buyer: 1, status: 1 });
rentalSchema.index({ seller: 1, status: 1 });
rentalSchema.index({ tool: 1 });

module.exports = mongoose.model('Rental', rentalSchema);
module.exports.RENTAL_STATUSES = RENTAL_STATUSES;
module.exports.DEPOSIT_STATUSES = DEPOSIT_STATUSES;
