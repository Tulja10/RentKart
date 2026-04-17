/**
 * Notification Routes
 * GET /api/notifications          — Get notifications
 * PUT /api/notifications/:id/read — Mark as read
 * PUT /api/notifications/read-all — Mark all as read
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require('../controllers/notificationController');

router.use(auth);

router.get('/', getNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);

module.exports = router;
