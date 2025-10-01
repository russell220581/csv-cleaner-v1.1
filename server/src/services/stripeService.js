import Stripe from 'stripe';
import config from '../config/index.js';
import ApiError from '../utils/ApiError.js';
// We'll need the User model later to update the user's plan
// import User from '../api/users/userModel.js';

const stripe = new Stripe(config.stripe.apiKey);

/**
 * Creates a Stripe Checkout Session for a user to subscribe.
 * @param {object} user - The user object from our database.
 * @param {string} priceId - The ID of the Stripe Price object (e.g., 'price_123...').
 * @returns {Promise<Stripe.Checkout.Session>} The created checkout session object.
 */
export const createCheckoutSession = async (user, priceId) => {
  if (!config.stripe.paymentsEnabled) {
    throw new ApiError(503, 'Payment processing is currently disabled.');
  }

  // In a real app, you might create the Stripe customer only once
  // and store the customer ID on your user model.
  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name,
    metadata: {
      userId: user.id.toString(), // Store our app's user ID in Stripe metadata
    },
  });

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'subscription',
    customer: customer.id,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    // These URLs would point to your frontend application
    success_url: `${config.cors.clientUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.cors.clientUrl}/dashboard`,
  });

  return session;
};

/**
 * Handles incoming Stripe webhook events.
 * This is the most critical function for activating subscriptions.
 * @param {Buffer} payload - The raw request body from Stripe.
 * @param {string} signature - The 'stripe-signature' header from the request.
 * @returns {Promise<void>}
 */
export const handleWebhook = async (payload, signature) => {
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      config.stripe.webhookSecret
    );
  } catch (err) {
    console.error(`❌ Error verifying webhook signature: ${err.message}`);
    throw new ApiError(400, `Webhook Error: ${err.message}`);
  }

  const session = event.data.object;

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      // Payment is successful. Provision the service.
      console.log('Checkout session was successful!');

      // TODO: Retrieve the customer and find the associated user in our DB
      // const customer = await stripe.customers.retrieve(session.customer);
      // const userId = customer.metadata.userId;

      // TODO: Update the user's plan in our database to 'paid'
      // await User.findByIdAndUpdate(userId, { plan: 'paid', stripeCustomerId: customer.id });
      break;

    case 'customer.subscription.deleted':
    case 'customer.subscription.updated':
      // Handle subscription cancellations or changes (e.g., downgrading)
      // TODO: Find user by stripeCustomerId and update their plan to 'free'
      console.log(`Subscription event: ${event.type}`);
      break;

    default:
      console.log(`Unhandled Stripe event type: ${event.type}`);
  }
};
