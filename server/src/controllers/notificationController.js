/**
 * Notification Controller
 * Fetch and manage in-app notifications.
 */
const Notification = require('../models/Notification');
const { success, error } = require('../utils/response');

/**
 * GET /api/notifications
 * Get user notifications (latest 50, with unread count)
 */
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false,
    });

    const formatted = notifications.map(n => ({
      id: n._id,
      type: n.type,
      title: n.title,
      message: n.message,
      relatedId: n.relatedId,
      relatedModel: n.relatedModel,
      read: n.read,
      createdAt: n.createdAt,
    }));

    return success(res, 'Notifications fetched', {
      unreadCount,
      notifications: formatted,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifications/:id/read
 * Mark a notification as read
 */
const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return error(res, 'Notification not found', 404);
    }

    if (notification.user.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorized', 403);
    }

    notification.read = true;
    await notification.save();

    return success(res, 'Notification marked as read');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/notifications/read-all
 * Mark all notifications as read
 */
const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { read: true }
    );

    return success(res, 'All notifications marked as read');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
