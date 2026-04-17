/**
 * Request Routes
 * POST /api/requests           — Create rental request (buyer)
 * GET  /api/requests/sent      — Buyer's sent requests
 * GET  /api/requests/received  — Seller's incoming requests
 * POST /api/requests/:id/accept — Seller accepts
 * POST /api/requests/:id/reject — Seller rejects
 * POST /api/requests/:id/cancel — Buyer cancels
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createRequestValidator } = require('../utils/validators');
const {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
} = require('../controllers/requestController');

// All request routes require auth
router.use(auth);

router.post('/', createRequestValidator, createRequest);
router.get('/sent', getSentRequests);
router.get('/received', getReceivedRequests);
router.post('/:id/accept', acceptRequest);
router.post('/:id/reject', rejectRequest);
router.post('/:id/cancel', cancelRequest);

module.exports = router;
