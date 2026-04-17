/**
 * Input Validators
 * Validation chains for express-validator.
 */
const { body, query, param } = require('express-validator');

// ---- Auth validators ----
const signupValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('phone').optional().trim(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('startAsRole').optional().isIn(['buyer', 'seller']).withMessage('Role must be buyer or seller'),
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

// ---- Tool validators ----
const createToolValidator = [
  body('name').trim().notEmpty().withMessage('Tool name is required').isLength({ min: 3, max: 100 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ min: 20, max: 1000 }),
  body('pricePerDay').isFloat({ min: 1 }).withMessage('Price per day must be at least 1'),
  body('deposit').isFloat({ min: 0 }).withMessage('Deposit must be 0 or greater'),
  body('category').notEmpty().withMessage('Category is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('images').isArray({ min: 1 }).withMessage('At least one image is required'),
];

// ---- Request validators ----
const createRequestValidator = [
  body('toolId').notEmpty().withMessage('Tool ID is required'),
  body('proposedPrice').isFloat({ min: 0 }).withMessage('Proposed price must be 0 or greater'),
  body('startDate').notEmpty().withMessage('Start date is required'),
  body('endDate').notEmpty().withMessage('End date is required'),
];

// ---- Review validators ----
const createReviewValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 1000 }),
];

// ---- Pagination validators ----
const paginationValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
];

// ---- ObjectId param validator ----
const objectIdValidator = (paramName) => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName}`),
];

module.exports = {
  signupValidator,
  loginValidator,
  createToolValidator,
  createRequestValidator,
  createReviewValidator,
  paginationValidator,
  objectIdValidator,
};
