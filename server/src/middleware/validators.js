import { body, validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Format errors into a single message string
    const errorMessages = errors
      .array()
      .map((err) => err.msg)
      .join(' ');
    return next(new ApiError(400, errorMessages));
  }
  next();
};

export const validateRegistration = [
  body('name', 'Name is required and cannot be empty.')
    .not()
    .isEmpty()
    .trim()
    .escape(),
  body('email', 'Please provide a valid email address.')
    .isEmail()
    .normalizeEmail(),
  body('password', 'Password must be at least 6 characters long.').isLength({
    min: 6,
  }),
  handleValidationErrors,
];

export const validateLogin = [
  body('email', 'Please provide a valid email address.')
    .isEmail()
    .normalizeEmail(),
  body('password', 'Password cannot be empty.').not().isEmpty(),
  handleValidationErrors,
];

// Add other validators as needed, e.g., for updating details or resetting password
export const validatePasswordReset = [
  body('password', 'Password must be at least 6 characters long.').isLength({
    min: 6,
  }),
  handleValidationErrors,
];
