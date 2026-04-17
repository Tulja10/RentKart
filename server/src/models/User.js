/**
 * User Model
 * Stores both buyer & seller roles in same user document.
 * Fields aligned with frontend CurrentUser + ToolOwner + SellerProfile interfaces.
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: 2,
    maxlength: 100,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  phone: {
    type: String,
    trim: true,
    default: '',
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false, // Never return password in queries by default
  },
  avatar: {
    type: String,
    default: '',
  },
  location: {
    type: String,
    default: '',
  },
  // GeoJSON for proximity search (lng, lat)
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

  // ---- Role Management ----
  isSeller: {
    type: Boolean,
    default: false,
  },

  // ---- Trust Scores (0-100) ----
  trustScores: {
    buyerScore: { type: Number, default: 50, min: 0, max: 100 },
    sellerScore: { type: Number, default: 50, min: 0, max: 100 },
  },

  // ---- Seller Profile (embedded) ----
  sellerProfile: {
    isRegistered: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    bankAccountLinked: { type: Boolean, default: false },
    totalEarnings: { type: Number, default: 0 },
    kycDocumentUrl: { type: String, default: '' },
  },

  // ---- Verification ----
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },

  // ---- OTP (for phone/email verification) ----
  otp: {
    code: { type: String, default: null },
    expiresAt: { type: Date, default: null },
  },

  // ---- Stats (denormalized for performance) ----
  totalRentals: { type: Number, default: 0 },
  completedRentals: { type: Number, default: 0 },
  damageReports: { type: Number, default: 0 },

}, {
  timestamps: true, // adds createdAt, updatedAt
});

// 2dsphere index for geo queries
userSchema.index({ coordinates: '2dsphere' });
// Note: email index is auto-created by unique: true on the field

// ---- Pre-save hook: hash password ----
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ---- Instance method: compare password ----
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ---- Instance method: return safe user object (no password) ----
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
