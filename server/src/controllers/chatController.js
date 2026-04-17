/**
 * Chat Controller
 * Manages messages between buyer and seller for a rental.
 * Chat is only allowed after rental status >= APPROVED.
 */
const ChatMessage = require('../models/ChatMessage');
const Rental = require('../models/Rental');
const { success, error } = require('../utils/response');

// Statuses that allow chat
const CHAT_ALLOWED_STATUSES = ['APPROVED', 'INSPECTION', 'BORROWED', 'RETURNED', 'COMPLETED', 'DAMAGED'];

/**
 * GET /api/chat/rental/:rentalId
 * Get chat messages for a rental
 */
const getMessages = async (req, res, next) => {
  try {
    const { rentalId } = req.params;

    const rental = await Rental.findById(rentalId);
    if (!rental) {
      return error(res, 'Rental not found', 404);
    }

    // Only buyer or seller can view chat
    const userId = req.user._id.toString();
    if (rental.buyer.toString() !== userId && rental.seller.toString() !== userId) {
      return error(res, 'You are not part of this rental', 403);
    }

    // Check if chat is allowed
    if (!CHAT_ALLOWED_STATUSES.includes(rental.status)) {
      return error(res, 'Chat is only available after the rental is approved', 400);
    }

    const messages = await ChatMessage.find({ rental: rentalId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 });

    const formatted = messages.map(m => ({
      id: m._id,
      senderId: m.sender._id,
      senderName: m.sender.name,
      text: m.text,
      timestamp: m.createdAt,
    }));

    return success(res, 'Chat messages fetched', formatted);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/chat/rental/:rentalId
 * Send a message in rental chat
 * Body: { text: string }
 */
const sendMessage = async (req, res, next) => {
  try {
    const { rentalId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return error(res, 'Message text is required', 400);
    }

    const rental = await Rental.findById(rentalId);
    if (!rental) {
      return error(res, 'Rental not found', 404);
    }

    // Only buyer or seller can chat
    const userId = req.user._id.toString();
    if (rental.buyer.toString() !== userId && rental.seller.toString() !== userId) {
      return error(res, 'You are not part of this rental', 403);
    }

    // Check if chat is allowed
    if (!CHAT_ALLOWED_STATUSES.includes(rental.status)) {
      return error(res, 'Chat is only available after the rental is approved', 400);
    }

    const message = await ChatMessage.create({
      rental: rentalId,
      sender: req.user._id,
      text: text.trim(),
    });

    const populated = await ChatMessage.findById(message._id)
      .populate('sender', 'name avatar');

    return success(res, 'Message sent', {
      id: populated._id,
      senderId: populated.sender._id,
      senderName: populated.sender.name,
      text: populated.text,
      timestamp: populated.createdAt,
    }, 201);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
