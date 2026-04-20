/**
 * Tool Controller
 * CRUD for tool listings, search with filters, geo-sort, pagination.
 */
const { validationResult } = require('express-validator');
const Tool = require('../models/Tool');
const { success, error, paginated } = require('../utils/response');
const { sortByDistance, buildGeoQuery, getBoundingBox, haversineDistance } = require('../services/geoService');

/**
 * POST /api/tools
 * Create a new tool listing (seller only)
 */
const createTool = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return error(res, 'Validation failed', 400, { errors: errors.array() });
    }

    const {
      name, description, pricePerDay, deposit,
      category, subcategory, images, location,
      usageGuide, unavailableDates, latitude, longitude,
    } = req.body;

    const toolData = {
      name,
      description,
      pricePerDay,
      deposit,
      category,
      subcategory: subcategory || '',
      images,
      owner: req.user._id,
      location,
      usageGuide: usageGuide || '',
      unavailableDates: unavailableDates || [],
    };

    // Set coordinates if provided
    if (latitude && longitude) {
      toolData.coordinates = {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };
    }

    const tool = await Tool.create(toolData);
    const populated = await Tool.findById(tool._id).populate('owner', 'name avatar trustScores isSeller phoneVerified sellerProfile totalRentals completedRentals damageReports createdAt');

    return success(res, 'Tool listed successfully', formatToolResponse(populated), 201);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tools
 * Browse tools with filters, pagination, and sorting.
 * Query params: category, subcategory, minPrice, maxPrice, lat, lng, maxDistance,
 *               available, sort (nearest|cheapest), page, limit, search
 */
const getTools = async (req, res, next) => {
  try {
    const {
      category, subcategory, minPrice, maxPrice,
      lat, lng, maxDistance,
      available, sort, page = 1, limit = 20, search,
    } = req.query;

    const query = { status: { $in: ['Active'] } };

    // Category filter
    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;

    // Price range filter
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) query.pricePerDay.$lte = parseFloat(maxPrice);
    }

    // Availability filter
    if (available === 'true') query.available = true;

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Determine sort order
    let sortOrder = {};
    if (sort === 'cheapest') {
      sortOrder = { pricePerDay: 1 };
    } else {
      sortOrder = { createdAt: -1 }; // Default: newest first
    }

    // If geo coordinates provided, use bounding box filter
    if (lat && lng && maxDistance) {
      const latFloat = parseFloat(lat);
      const lngFloat = parseFloat(lng);
      const maxDistFloat = parseFloat(maxDistance);
      
      const { minLat, maxLat, minLng, maxLng } = getBoundingBox(latFloat, lngFloat, maxDistFloat);
      
      // MongoDB coordinates are [lng, lat]
      query['coordinates.coordinates.0'] = { $gte: minLng, $lte: maxLng };
      query['coordinates.coordinates.1'] = { $gte: minLat, $lte: maxLat };
      
      // If we are nearest, sorting happens manually later in JS
      if (!sort || sort === 'nearest') {
        sortOrder = {};
      }
    }

    let tools = await Tool.find(query)
      .populate('owner', 'name avatar trustScores isSeller phoneVerified sellerProfile totalRentals completedRentals damageReports createdAt')
      .sort(sortOrder);

    let formattedTools;
    let finalTotal = tools.length;

    // Apply exact Haversine distance and sort properly
    if (lat && lng) {
      const withDistance = sortByDistance(tools, parseFloat(lat), parseFloat(lng));
      let exactMatches = withDistance;

      if (maxDistance) {
        // Precise Haversine cut-off (Bounding box returns a square, this cuts off corners to make a radius)
        exactMatches = exactMatches.filter(t => t.distance <= parseFloat(maxDistance));
      }

      finalTotal = exactMatches.length;
      
      // Manual Pagination since sorting/filtering was done in memory
      formattedTools = exactMatches.slice(skip, skip + parseInt(limit)).map(formatToolPlainObject);
    } else {
      // Normal MongoDB pagination handling
      finalTotal = await Tool.countDocuments(query);
      tools = await Tool.find(query)
        .populate('owner', 'name avatar trustScores isSeller phoneVerified sellerProfile totalRentals completedRentals damageReports createdAt')
        .sort(sortOrder)
        .skip(skip)
        .limit(parseInt(limit));
        
      formattedTools = tools.map(t => formatToolResponse(t));
    }

    return paginated(res, 'Tools fetched successfully', formattedTools, page, limit, finalTotal);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tools/my-listings
 * Get seller's own tool listings
 */
const getMyListings = async (req, res, next) => {
  try {
    const tools = await Tool.find({ owner: req.user._id })
      .populate('owner', 'name avatar trustScores isSeller')
      .sort({ createdAt: -1 });

    const formatted = tools.map(t => ({
      ...formatToolResponse(t),
      status: t.status,
      views: t.views,
      bookings: t.bookings,
    }));

    return success(res, 'Your listings fetched', formatted);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tools/:id
 * Get single tool details (public)
 */
const getToolById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if ID is a valid MongoDB ObjectId
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return error(res, 'Tool not found or invalid tool id', 404);
    }

    const tool = await Tool.findById(id)
      .populate('owner', 'name avatar trustScores isSeller phoneVerified sellerProfile totalRentals completedRentals damageReports createdAt');

    if (!tool) {
      return error(res, 'Tool not found', 404);
    }

    // Increment views
    tool.views += 1;
    await tool.save();

    return success(res, 'Tool details fetched', formatToolResponse(tool));
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/tools/:id
 * Edit a tool listing (owner only)
 */
const updateTool = async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) {
      return error(res, 'Tool not found', 404);
    }

    // Only owner can edit
    if (tool.owner.toString() !== req.user._id.toString()) {
      return error(res, 'You can only edit your own listings', 403);
    }

    const allowedFields = [
      'name', 'description', 'pricePerDay', 'deposit',
      'category', 'subcategory', 'images', 'location',
      'usageGuide', 'unavailableDates', 'available',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        tool[field] = req.body[field];
      }
    }

    // Update coordinates
    if (req.body.latitude && req.body.longitude) {
      tool.coordinates = {
        type: 'Point',
        coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)],
      };
    }

    await tool.save();
    const populated = await Tool.findById(tool._id).populate('owner', 'name avatar trustScores isSeller');

    return success(res, 'Tool updated successfully', formatToolResponse(populated));
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/tools/:id
 * Delete a tool listing (owner only)
 */
const deleteTool = async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) {
      return error(res, 'Tool not found', 404);
    }

    if (tool.owner.toString() !== req.user._id.toString()) {
      return error(res, 'You can only delete your own listings', 403);
    }

    await Tool.findByIdAndDelete(req.params.id);
    return success(res, 'Tool deleted successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/tools/:id/pause
 * Toggle pause/unpause a tool listing (owner only)
 */
const togglePause = async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) {
      return error(res, 'Tool not found', 404);
    }

    if (tool.owner.toString() !== req.user._id.toString()) {
      return error(res, 'You can only manage your own listings', 403);
    }

    tool.status = tool.status === 'Active' ? 'Paused' : 'Active';
    tool.available = tool.status === 'Active';
    await tool.save();

    return success(res, `Tool ${tool.status === 'Active' ? 'resumed' : 'paused'} successfully`, {
      id: tool._id,
      status: tool.status,
      available: tool.available,
    });
  } catch (err) {
    next(err);
  }
};

// ---- Helper: Format tool response to match frontend Tool interface ----
function formatToolResponse(tool) {
  const t = tool.toObject ? tool.toObject() : tool;
  return formatToolPlainObject(t);
}

function formatToolPlainObject(t) {
  const owner = t.owner || {};
  return {
    id: t._id,
    name: t.name,
    description: t.description,
    pricePerDay: t.pricePerDay,
    deposit: t.deposit,
    category: t.category,
    subcategory: t.subcategory,
    images: t.images,
    owner: {
      id: owner._id || owner,
      name: owner.name || '',
      avatar: owner.avatar || '',
      trustScore: owner.trustScores?.sellerScore || 0,
      verified: owner.sellerProfile?.verificationStatus === 'verified',
      phoneVerified: owner.phoneVerified || false,
      idVerified: !!owner.sellerProfile?.kycDocumentUrl,
      isSeller: owner.isSeller || false,
      totalRentals: owner.totalRentals || 0,
      completedRentals: owner.completedRentals || 0,
      damageReports: owner.damageReports || 0,
      memberSince: owner.createdAt ? new Date(owner.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '',
    },
    distance: t.distance || 0,
    available: t.available,
    location: t.location,
    usageGuide: t.usageGuide,
    unavailableDates: t.unavailableDates || [],
    status: t.status,
    views: t.views,
    bookings: t.bookings,
  };
}

module.exports = {
  createTool,
  getTools,
  getMyListings,
  getToolById,
  updateTool,
  deleteTool,
  togglePause,
};
