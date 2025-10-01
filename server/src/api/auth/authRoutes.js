import express from 'express';
import {
  loginUser,
  getMe,
  logoutUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
} from './authController.js';
import {
  validateLogin,
  validatePasswordReset,
} from '../../middleware/validators.js';
import protect from '../../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', validateLogin, loginUser);
router.post('/logout', logoutUser);

router.get('/me', protect, getMe);

router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', validatePasswordReset, resetPassword);

export default router;
