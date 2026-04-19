/**
 * User Controller
 * Profile management, mode switching, seller registration, KYC upload.
 */
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { success, error } = require('../utils/response');

// Multer config for KYC document uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads', 'kyc'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `kyc-${req.user._id}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and PDF files are allowed'));
    }
  },
});

/**
 * GET /api/user/me
 * Get current user profile
 */
const getMe = async (req, res, next) => {
  try {
    const user = req.user.toSafeObject();
    return success(res, 'User profile fetched', {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      location: user.location,
      avatar: user.avatar,
      isSeller: user.isSeller,
      mode: user.isSeller ? 'seller' : 'buyer',
      trustScores: user.trustScores,
      sellerProfile: user.sellerProfile,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      totalRentals: user.totalRentals,
      completedRentals: user.completedRentals,
      damageReports: user.damageReports,
      createdAt: user.createdAt,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/user/me
 * Update user profile
 */
const updateMe = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'location', 'avatar'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Handle coordinates update
    if (req.body.latitude && req.body.longitude) {
      updates.coordinates = {
        type: 'Point',
        coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)],
      };
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    const safeUser = user.toSafeObject();

    return success(res, 'Profile updated successfully', {
      id: safeUser._id,
      name: safeUser.name,
      email: safeUser.email,
      phone: safeUser.phone,
      location: safeUser.location,
      avatar: safeUser.avatar,
      isSeller: safeUser.isSeller,
      trustScores: safeUser.trustScores,
      sellerProfile: safeUser.sellerProfile,
      emailVerified: safeUser.emailVerified,
      phoneVerified: safeUser.phoneVerified,
      createdAt: safeUser.createdAt,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/user/switch-mode
 * Switch between buyer and seller mode
 */
const switchMode = async (req, res, next) => {
  try {
    const { mode } = req.body;

    if (!['buyer', 'seller'].includes(mode)) {
      return error(res, 'Mode must be "buyer" or "seller"', 400);
    }

    if (mode === 'seller' && !req.user.isSeller) {
      await User.findByIdAndUpdate(req.user._id, {
        isSeller: true,
        'sellerProfile.isRegistered': true,
        'sellerProfile.verificationStatus': 'pending'
      });
    }

    // Mode is client-side state, but we acknowledge the switch
    return success(res, `Switched to ${mode} mode`, { mode });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/user/register-seller
 * Register as a seller with KYC details
 */
const registerSeller = async (req, res, next) => {
  try {
    const { bankAccountLinked } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        isSeller: true,
        'sellerProfile.isRegistered': true,
        'sellerProfile.verificationStatus': 'pending',
        'sellerProfile.bankAccountLinked': bankAccountLinked || false,
      },
      { new: true }
    );

    const safeUser = user.toSafeObject();

    return success(res, 'Seller registration submitted. Verification pending.', {
      id: safeUser._id,
      isSeller: safeUser.isSeller,
      sellerProfile: safeUser.sellerProfile,
    }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/user/kyc-upload
 * Upload KYC document (ID proof)
 */
const kycUpload = [
  upload.single('document'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return error(res, 'Please upload a document', 400);
      }

      const documentUrl = `/uploads/kyc/${req.file.filename}`;

      await User.findByIdAndUpdate(req.user._id, {
        'sellerProfile.kycDocumentUrl': documentUrl,
        'sellerProfile.verificationStatus': 'pending',
      });

      return success(res, 'KYC document uploaded successfully', {
        documentUrl,
        verificationStatus: 'pending',
      });
    } catch (err) {
      next(err);
    }
  },
];

module.exports = {
  getMe,
  updateMe,
  switchMode,
  registerSeller,
  kycUpload,
};
