/**
 * Chat Routes
 * GET  /api/chat/rental/:rentalId — Get messages
 * POST /api/chat/rental/:rentalId — Send message
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getMessages,
  sendMessage,
} = require('../controllers/chatController');

router.use(auth);

router.get('/rental/:rentalId', getMessages);
router.post('/rental/:rentalId', sendMessage);

module.exports = router;
