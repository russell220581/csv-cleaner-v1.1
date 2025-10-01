import asyncHandler from 'express-async-handler';
import ApiError from '../utils/ApiError.js';
import User from '../api/users/userModel.js';

const FIVE_MB = 5 * 1024 * 1024;
const ONE_HUNDRED_MB = 100 * 1024 * 1024;
const FREE_PLAN_JOB_LIMIT = 10;

/**
 * Middleware to check if a user is allowed to upload a file based on their plan.
 * This should run AFTER the 'protect' and 'multer' middleware.
 */
const checkUsageLimits = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;

  if (!req.file) {
    // This should ideally not be hit if the frontend always sends a file,
    // but it's a good safeguard.
    return next(new ApiError(400, 'No file was uploaded.'));
  }

  const fileSize = req.file.size;
  let user = req.user; // Get the user object from the protect middleware

  // --- Free Plan Checks ---
  if (user.plan === 'free') {
    // 1. Check file size limit
    if (fileSize > FIVE_MB) {
      return next(
        new ApiError(
          413,
          `File size (${(fileSize / 1024 / 1024).toFixed(
            2
          )}MB) exceeds the 5MB limit for the free plan.`
        )
      );
    }

    // 2. Check monthly job limit with reset logic
    const now = new Date();
    let needsSave = false;

    // If the user has a last job date and it's from a previous month, reset their count
    if (
      user.lastJobDate &&
      (user.lastJobDate.getMonth() !== now.getMonth() ||
        user.lastJobDate.getFullYear() !== now.getFullYear())
    ) {
      console.log(`Resetting monthly job count for user ${userId}.`);
      user.monthlyJobCount = 0;
      needsSave = true; // Mark that we need to save the user document
    }

    // Now check the (potentially reset) count
    if (user.monthlyJobCount >= FREE_PLAN_JOB_LIMIT) {
      return next(
        new ApiError(
          429,
          'You have exceeded your monthly job limit of 10. Upgrade to a paid plan for unlimited jobs.'
        )
      );
    }

    // If we reset the count, save the changes to the database
    if (needsSave) {
      // We use User.findByIdAndUpdate to avoid triggering password hooks etc.
      await User.findByIdAndUpdate(userId, { monthlyJobCount: 0 });
    }
  }
  // --- Paid Plan Checks ---
  else if (user.plan === 'paid') {
    // Check file size limit for paid users
    if (fileSize > ONE_HUNDRED_MB) {
      return next(
        new ApiError(
          413,
          `File size (${(fileSize / 1024 / 1024).toFixed(
            2
          )}MB) exceeds the 100MB limit for the paid plan.`
        )
      );
    }
  }

  // If all checks pass, proceed to the final controller
  next();
});

export default checkUsageLimits;
