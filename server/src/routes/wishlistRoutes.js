/**
 * Wishlist Routes
 * GET    /api/wishlist          — Get wishlist
 * POST   /api/wishlist/:toolId  — Add to wishlist
 * DELETE /api/wishlist/:toolId  — Remove from wishlist
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');

router.use(auth);

router.get('/', getWishlist);
router.post('/:toolId', addToWishlist);
router.delete('/:toolId', removeFromWishlist);

module.exports = router;
