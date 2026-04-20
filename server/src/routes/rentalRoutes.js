/**
 * Rental Routes
 * GET  /api/rentals/my-rentals          — Buyer's rentals
 * GET  /api/rentals/my-listings-rentals — Seller's rental orders
 * POST /api/rentals/:id/approve         — Seller approves
 * POST /api/rentals/:id/reject          — Seller rejects
 * POST /api/rentals/:id/inspect         — Buyer starts inspection
 * POST /api/rentals/:id/accept-condition — Buyer accepts tool → BORROWED
 * POST /api/rentals/:id/reject-condition — Buyer rejects tool → CANCELLED
 * POST /api/rentals/:id/return          — Buyer returns tool
 * POST /api/rentals/:id/complete        — Seller confirms OK
 * POST /api/rentals/:id/damage          — Seller reports damage
 * POST /api/rentals/:id/dispute         — Either party disputes
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getMyRentals,
  getMyListingsRentals,
  approveRental,
  rejectRental,
  startInspection,
  acceptCondition,
  rejectCondition,
  returnTool,
  completeRental,
  reportDamage,
  raiseDispute,
} = require('../controllers/rentalController');

// All rental routes require auth
router.use(auth);

router.get('/my-rentals', getMyRentals);
router.get('/my-listings-rentals', getMyListingsRentals);
router.get('/:id', require('../controllers/rentalController').getRentalById);

// FSM state transitions
router.post('/:id/approve', approveRental);
router.post('/:id/reject', rejectRental);
router.post('/:id/inspect', startInspection);
router.post('/:id/accept-condition', acceptCondition);
router.post('/:id/reject-condition', rejectCondition);
router.post('/:id/return', returnTool);
router.post('/:id/complete', completeRental);
router.post('/:id/damage', reportDamage);
router.post('/:id/dispute', raiseDispute);

module.exports = router;
