/**
 * ChatMessage Model
 * Messages between buyer and seller for a rental.
 * Chat is only allowed after rental status >= APPROVED.
 * Aligned with frontend ChatMessage interface.
 */
const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  rental: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Rental',
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  text: {
    type: String,
    required: [true, 'Message text is required'],
    maxlength: 1000,
  },
}, {
  timestamps: true,
});

// Index for fetching messages by rental
chatMessageSchema.index({ rental: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
