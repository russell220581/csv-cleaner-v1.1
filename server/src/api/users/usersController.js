import asyncHandler from 'express-async-handler';
import User from './userModel.js';
import { sendVerificationEmail } from '../../services/emailService.js';
import ApiError from '../../utils/ApiError.js';

/**
 * @desc    Register a new user
 * @route   POST /api/users/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new ApiError(409, 'A user with this email already exists.'); // 409 Conflict
  }

  const user = new User({ name, email, password });
  const verificationToken = user.getVerificationToken();
  await user.save();

  try {
    await sendVerificationEmail(user.email, verificationToken);
    res.status(201).json({
      success: true,
      message: `A verification email has been sent to ${user.email}. Please check your inbox.`,
    });
  } catch (error) {
    // This is important for cleanup. If the email fails, we shouldn't leave a
    // non-verifiable user in the database.
    await User.findByIdAndDelete(user._id);
    throw new ApiError(
      500,
      'Email could not be sent. Please try registering again.'
    );
  }
});

/**
 * @desc    Update user details (name, email)
 * @route   PUT /api/users/me
 * @access  Private
 */
const updateMyDetails = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  // We don't allow password updates via this endpoint
  if (req.body.password) {
    throw new ApiError(
      400,
      'You cannot update your password from this endpoint.'
    );
  }

  // Find user by the ID from the protect middleware
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, email },
    {
      new: true, // Return the updated document
      runValidators: true, // Run model validators on update
    }
  );

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    plan: user.plan,
  });
});

export { registerUser, updateMyDetails };
