import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import User from '../users/userModel.js';
import ApiError from '../../utils/ApiError.js';
import generateTokenAndSetCookie from '../../utils/generateToken.js';
import { sendPasswordResetEmail } from '../../services/emailService.js';
import bcrypt from 'bcryptjs';

/**
 * @desc    Authenticate user & get token (Login)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isVerified) {
    throw new ApiError(
      403,
      'Please verify your email address before logging in.'
    );
  }

  generateTokenAndSetCookie(user._id, res);

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    plan: user.plan,
  });
});

/**
 * @desc    Get current logged in user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    plan: req.user.plan,
  });
});

/**
 * @desc    Log user out / clear cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logoutUser = (req, res) => {
  res.cookie('token', 'loggedout', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
};

/**
 * @desc    Verify user's email address
 * @route   GET /api/auth/verify-email/:token
 * @access  Public
 */
const verifyEmail = asyncHandler(async (req, res) => {
  // 1. Get token from URL params and hash it
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  // 2. Find the user with this hashed token that hasn't expired
  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: Date.now() },
  });

  // 3. If no user is found, the token is invalid or expired
  if (!user) {
    throw new ApiError(400, 'Invalid or expired verification token.');
  }

  // 4. If user is found, update their document
  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save({ validateBeforeSave: false }); // Save the changes

  // 5. Log the user in by generating a token and cookie
  generateTokenAndSetCookie(user._id, res);

  // 6. Send a success response with the user data
  res.status(200).json({
    message: 'Email verified successfully. You are now logged in.',
    // --- THIS IS THE CRITICAL FIX ---
    // We need to return the user object so the Redux slice can be updated
    _id: user._id,
    name: user.name,
    email: user.email,
    plan: user.plan,
  });
});

/**
 * @desc    Forgot password
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(200).json({
      success: true,
      message:
        'If a user with that email exists, a password reset link has been sent.',
    });
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  try {
    await sendPasswordResetEmail(user.email, resetToken);
    res.status(200).json({
      success: true,
      message: 'A password reset link has been sent to your email.',
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordTokenExpires = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError(500, 'Email could not be sent. Please try again later.');
  }
});

/**
 * @desc    Reset password with token
 * @route   PUT /api/auth/reset-password/:token
 * @access  Public
 */
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordTokenExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token.');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordTokenExpires = undefined;
  await user.save();

  generateTokenAndSetCookie(user._id, res);

  res
    .status(200)
    .json({ success: true, message: 'Password has been reset successfully.' });
});

export {
  loginUser,
  getMe,
  logoutUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
};
