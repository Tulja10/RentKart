/**
 * Tool Routes
 * POST   /api/tools              — Create listing (seller only)
 * GET    /api/tools              — Browse/search tools (public)
 * GET    /api/tools/my-listings  — Seller's listings (auth)
 * GET    /api/tools/:id          — Tool details (public)
 * PUT    /api/tools/:id          — Edit listing (owner only)
 * DELETE /api/tools/:id          — Delete listing (owner only)
 * PATCH  /api/tools/:id/pause    — Pause/resume listing (owner only)
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireSeller } = require('../middleware/rbac');
const { createToolValidator } = require('../utils/validators');
const {
  createTool,
  getTools,
  getMyListings,
  getToolById,
  updateTool,
  deleteTool,
  togglePause,
} = require('../controllers/toolController');

// Public routes
router.get('/', getTools);

// Protected routes (MUST come before /:id parameterized route)
router.get('/my-listings', auth, requireSeller, getMyListings);
router.post('/', auth, requireSeller, createToolValidator, createTool);

// Parameterized routes
router.get('/:id', getToolById);
router.put('/:id', auth, requireSeller, updateTool);
router.delete('/:id', auth, requireSeller, deleteTool);
router.patch('/:id/pause', auth, requireSeller, togglePause);

module.exports = router;
