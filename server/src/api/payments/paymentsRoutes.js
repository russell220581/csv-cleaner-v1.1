import express from 'express';
import {
  createSubscriptionCheckout,
  stripeWebhookHandler,
} from './paymentsController.js';
import protect from '../../middleware/authMiddleware.js';

const router = express.Router();

router.post('/create-checkout-session', protect, createSubscriptionCheckout);

// This route requires special handling to receive the raw request body,
// which is needed for Stripe's signature verification.
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhookHandler
);

export default router;
