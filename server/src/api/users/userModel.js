import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name.'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide your email.'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email.',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password.'],
      minlength: 6,
      select: false, // Never send the password in query results
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: String,
    verificationTokenExpires: Date,
    resetPasswordToken: String,
    resetPasswordTokenExpires: Date,

    // --- SaaS Plan and Usage Fields ---
    plan: {
      type: String,
      enum: ['free', 'paid'],
      default: 'free',
    },
    monthlyJobCount: {
      type: Number,
      default: 0,
    },
    lastJobDate: {
      type: Date,
    },

    // --- Payment Integration Fields ---
    stripeCustomerId: {
      type: String,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
  }
);

// --- Mongoose Middleware (Hooks) ---

// Hash password before saving the user document
userSchema.pre('save', async function (next) {
  // Only run this function if password was actually modified
  if (!this.isModified('password')) return next();

  // Hash the password with a cost of 12
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);

  next();
});

// --- Mongoose Instance Methods ---

/**
 * Generates and hashes an email verification token.
 * @returns {string} The unhashed token to be sent to the user.
 */
userSchema.methods.getVerificationToken = function () {
  const token = crypto.randomBytes(20).toString('hex');

  this.verificationToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  this.verificationTokenExpires = Date.now() + 15 * 60 * 1000; // Expires in 15 minutes

  return token;
};

/**
 * Generates and hashes a password reset token.
 * @returns {string} The unhashed token to be sent to the user.
 */
userSchema.methods.getResetPasswordToken = function () {
  const token = crypto.randomBytes(20).toString('hex');

  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  this.resetPasswordTokenExpires = Date.now() + 15 * 60 * 1000; // Expires in 15 minutes

  return token;
};

const User = mongoose.model('User', userSchema);

export default User;
