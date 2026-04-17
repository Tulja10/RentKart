/**
 * Wishlist Controller
 * Add, remove, and view saved/favorite tools.
 */
const Wishlist = require('../models/Wishlist');
const { success, error } = require('../utils/response');

/**
 * GET /api/wishlist
 * Get user's wishlist with populated tool data
 */
const getWishlist = async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id })
      .populate({
        path: 'tool',
        populate: { path: 'owner', select: 'name avatar trustScores isSeller' },
      })
      .sort({ createdAt: -1 });

    const formatted = items
      .filter(item => item.tool) // Filter out deleted tools
      .map(item => ({
        id: item._id,
        userId: item.user,
        toolId: item.tool._id,
        tool: {
          id: item.tool._id,
          name: item.tool.name,
          description: item.tool.description,
          pricePerDay: item.tool.pricePerDay,
          deposit: item.tool.deposit,
          category: item.tool.category,
          images: item.tool.images,
          owner: {
            id: item.tool.owner?._id,
            name: item.tool.owner?.name || '',
            avatar: item.tool.owner?.avatar || '',
            trustScore: item.tool.owner?.trustScores?.sellerScore || 0,
          },
          location: item.tool.location,
          available: item.tool.available,
        },
        createdAt: item.createdAt,
      }));

    return success(res, 'Wishlist fetched', formatted);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/wishlist/:toolId
 * Add a tool to wishlist
 */
const addToWishlist = async (req, res, next) => {
  try {
    const { toolId } = req.params;

    // Check if already in wishlist
    const existing = await Wishlist.findOne({ user: req.user._id, tool: toolId });
    if (existing) {
      return error(res, 'Tool is already in your wishlist', 400);
    }

    const item = await Wishlist.create({
      user: req.user._id,
      tool: toolId,
    });

    return success(res, 'Tool added to wishlist', {
      id: item._id,
      toolId: item.tool,
      createdAt: item.createdAt,
    }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/wishlist/:toolId
 * Remove a tool from wishlist
 */
const removeFromWishlist = async (req, res, next) => {
  try {
    const { toolId } = req.params;

    const result = await Wishlist.findOneAndDelete({
      user: req.user._id,
      tool: toolId,
    });

    if (!result) {
      return error(res, 'Tool not found in your wishlist', 404);
    }

    return success(res, 'Tool removed from wishlist');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
