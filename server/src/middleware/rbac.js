/**
 * RBAC Middleware
 * Role-based access control for buyer/seller mode enforcement.
 */

/**
 * Require user to be a registered seller
 */
const requireSeller = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication required.',
    });
  }

  if (!req.user.isSeller || !req.user.sellerProfile.isRegistered) {
    return res.status(403).json({
      status: 'error',
      message: 'Seller registration required. Please complete seller registration first.',
    });
  }

  next();
};

/**
 * Require user to be a verified seller
 */
const requireVerifiedSeller = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication required.',
    });
  }

  if (!req.user.isSeller || req.user.sellerProfile.verificationStatus !== 'verified') {
    return res.status(403).json({
      status: 'error',
      message: 'Verified seller status required.',
    });
  }

  next();
};

/**
 * Require specific mode from query parameter or body
 * Usage: requireMode('seller') or requireMode('buyer')
 */
const requireMode = (mode) => {
  return (req, res, next) => {
    if (mode === 'seller' && (!req.user.isSeller || !req.user.sellerProfile.isRegistered)) {
      return res.status(403).json({
        status: 'error',
        message: 'Seller mode required for this action.',
      });
    }
    next();
  };
};

module.exports = {
  requireSeller,
  requireVerifiedSeller,
  requireMode,
};
