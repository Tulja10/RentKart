/**
 * Wishlist Model
 * Stores saved/favorite tools for a user.
 * Aligned with frontend WishlistItem interface.
 */
const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  tool: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tool',
    required: true,
  },
}, {
  timestamps: true,
});

// Prevent duplicate entries
wishlistSchema.index({ user: 1, tool: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
