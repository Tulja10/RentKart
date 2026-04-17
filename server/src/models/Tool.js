/**
 * Tool Model
 * Represents a tool listing created by a seller.
 * Fields aligned with frontend Tool interface.
 */
const mongoose = require('mongoose');

const toolSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tool name is required'],
    trim: true,
    minlength: 3,
    maxlength: 100,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: 20,
    maxlength: 1000,
  },
  pricePerDay: {
    type: Number,
    required: [true, 'Price per day is required'],
    min: [1, 'Price must be at least ₹1'],
  },
  deposit: {
    type: Number,
    required: [true, 'Deposit amount is required'],
    min: 0,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Power Tools', 'Ladders', 'Cleaning', 'Electrical', 'Garden', 'Plumbing', 'Painting', 'Hand Tools'],
  },
  subcategory: {
    type: String,
    default: '',
  },
  images: {
    type: [String],
    validate: {
      validator: (v) => v.length >= 1,
      message: 'At least one image is required',
    },
  },

  // Owner reference
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  // Location (text)
  location: {
    type: String,
    required: [true, 'Location is required'],
  },
  // GeoJSON for proximity search
  coordinates: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0],
    },
  },

  available: {
    type: Boolean,
    default: true,
  },

  // Listing status: Active, Paused, Inactive
  status: {
    type: String,
    enum: ['Active', 'Paused', 'Inactive'],
    default: 'Active',
  },

  usageGuide: {
    type: String,
    default: '',
  },

  // Dates when tool is NOT available
  unavailableDates: {
    type: [String],
    default: [],
  },

  // Analytics (denormalized)
  views: { type: Number, default: 0 },
  bookings: { type: Number, default: 0 },

}, {
  timestamps: true,
});

// 2dsphere index for geo queries
toolSchema.index({ coordinates: '2dsphere' });

// Text index for search
toolSchema.index({ name: 'text', description: 'text' });

// Index for category + price filtering
toolSchema.index({ category: 1, pricePerDay: 1 });

// Index for owner lookups
toolSchema.index({ owner: 1 });

module.exports = mongoose.model('Tool', toolSchema);
