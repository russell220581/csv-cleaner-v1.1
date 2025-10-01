import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import asyncHandler from 'express-async-handler';
import ApiError from '../utils/ApiError.js';
import config from '../config/index.js';
import User from '../api/users/userModel.js';

const protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    // This is not a server error, it's an expected condition.
    // We send a 401 Unauthorized.
    return next(
      new ApiError(401, 'You are not logged in. Please log in to get access.')
    );
  }

  try {
    // 1) Verify token
    const decoded = await promisify(jwt.verify)(token, config.jwt.secret);

    // 2) Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return next(
        new ApiError(401, 'The user belonging to this token no longer exists.')
      );
    }

    // 3) Check if user is verified (optional, you might allow unverified users to see some things)
    // For now, we will enforce verification for all protected routes.
    if (!currentUser.isVerified) {
      return next(
        new ApiError(403, 'Please verify your email to access this resource.')
      );
    }

    // GRANT ACCESS TO PROTECTED ROUTE
    req.user = currentUser;
    next();
  } catch (error) {
    // This catches invalid tokens (bad signature, expired, etc.)
    return next(
      new ApiError(401, 'Invalid or expired token. Please log in again.')
    );
  }
});

export default protect;
