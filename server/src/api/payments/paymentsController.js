import asyncHandler from 'express-async-handler';
import {
  createCheckoutSession,
  handleWebhook,
} from '../../services/stripeService.js';
import config from '../../config/index.js';

/**
 * @desc    Create a Stripe checkout session for subscription
 * @route   POST /api/payments/create-checkout-session
 * @access  Private
 */
const createSubscriptionCheckout = asyncHandler(async (req, res) => {
  const user = req.user;
  // The price ID would come from your frontend, representing the selected plan
  const { priceId } = req.body;

  if (!priceId) {
    throw new ApiError(400, 'Price ID is required.');
  }

  const session = await createCheckoutSession(user, priceId);

  res.status(200).json({ sessionId: session.id, url: session.url });
});

/**
 * @desc    Handle incoming Stripe webhook events
 * @route   POST /api/payments/webhook
 * @access  Public (but verified by Stripe signature)
 */
const stripeWebhookHandler = asyncHandler(async (req, res) => {
  // We need the raw body for signature verification, so we use a special express middleware for this route
  const signature = req.headers['stripe-signature'];

  await handleWebhook(req.rawBody, signature);

  res.status(200).json({ received: true });
});

export { createSubscriptionCheckout, stripeWebhookHandler };
