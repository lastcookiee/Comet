const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

const router = express.Router();

// Subscription plans configuration
const SUBSCRIPTION_PLANS = {
  starter: {
    name: 'Starter',
    priceId: 'price_starter_monthly', // Replace with actual Stripe price ID
    price: 1900, // $19.00 in cents
    interval: 'month',
    features: [
      '5 video exports per month',
      '720p quality',
      'Basic AI effects',
      'Email support'
    ]
  },
  professional: {
    name: 'Professional',
    priceId: 'price_professional_monthly', // Replace with actual Stripe price ID
    price: 4900, // $49.00 in cents
    interval: 'month',
    features: [
      'Unlimited video exports',
      '4K quality',
      'Advanced AI effects',
      'Priority support',
      'Custom branding'
    ]
  },
  enterprise: {
    name: 'Enterprise',
    priceId: 'price_enterprise_monthly', // Replace with actual Stripe price ID
    price: 9900, // $99.00 in cents
    interval: 'month',
    features: [
      'Everything in Professional',
      '8K quality',
      'API access',
      'Dedicated support',
      'Custom integrations'
    ]
  }
};

// @desc    Get available subscription plans
// @route   GET /api/subscriptions/plans
// @access  Private
router.get('/plans', async (req, res) => {
  try {
    res.json({
      success: true,
      data: { plans: SUBSCRIPTION_PLANS }
    });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription plans'
    });
  }
});

// @desc    Create subscription
// @route   POST /api/subscriptions/create
// @access  Private
router.post('/create', async (req, res) => {
  try {
    const { planId, paymentMethodId } = req.body;

    if (!planId || !paymentMethodId) {
      return res.status(400).json({
        success: false,
        message: 'Plan ID and payment method are required'
      });
    }

    if (!SUBSCRIPTION_PLANS[planId]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription plan'
      });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create or get Stripe customer
    let customerId = user.subscription?.stripeCustomerId;
    
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user._id.toString()
        }
      });
      customerId = customer.id;
      
      // Update user with customer ID
      user.subscription.stripeCustomerId = customerId;
      await user.save();
    }

    // Attach payment method to customer
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });

    // Set as default payment method
    await stripe.customers.update(customerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId,
      },
    });

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: SUBSCRIPTION_PLANS[planId].priceId }],
      default_payment_method: paymentMethodId,
      expand: ['latest_invoice.payment_intent'],
    });

    // Update user subscription info
    user.subscription = {
      ...user.subscription,
      plan: planId,
      status: subscription.status,
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000)
    };
    await user.save();

    res.json({
      success: true,
      message: 'Subscription created successfully',
      data: {
        subscriptionId: subscription.id,
        status: subscription.status,
        clientSecret: subscription.latest_invoice.payment_intent.client_secret
      }
    });

  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create subscription'
    });
  }
});

// @desc    Get current subscription
// @route   GET /api/subscriptions/current
// @access  Private
router.get('/current', async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user || !user.subscription?.stripeSubscriptionId) {
      return res.json({
        success: true,
        data: { subscription: null }
      });
    }

    // Get subscription from Stripe
    const subscription = await stripe.subscriptions.retrieve(
      user.subscription.stripeSubscriptionId
    );

    // Update local subscription status
    user.subscription.status = subscription.status;
    user.subscription.currentPeriodStart = new Date(subscription.current_period_start * 1000);
    user.subscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
    await user.save();

    res.json({
      success: true,
      data: {
        subscription: {
          plan: user.subscription.plan,
          status: subscription.status,
          currentPeriodStart: user.subscription.currentPeriodStart,
          currentPeriodEnd: user.subscription.currentPeriodEnd,
          planDetails: SUBSCRIPTION_PLANS[user.subscription.plan]
        }
      }
    });

  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription'
    });
  }
});

// @desc    Cancel subscription
// @route   POST /api/subscriptions/cancel
// @access  Private
router.post('/cancel', async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user || !user.subscription?.stripeSubscriptionId) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    // Cancel subscription at period end
    const subscription = await stripe.subscriptions.update(
      user.subscription.stripeSubscriptionId,
      { cancel_at_period_end: true }
    );

    // Update user subscription status
    user.subscription.status = 'cancelled';
    await user.save();

    res.json({
      success: true,
      message: 'Subscription cancelled successfully. Access will continue until the end of your billing period.',
      data: {
        cancelledAt: new Date(subscription.canceled_at * 1000),
        accessUntil: new Date(subscription.current_period_end * 1000)
      }
    });

  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel subscription'
    });
  }
});

// @desc    Update subscription (upgrade/downgrade)
// @route   POST /api/subscriptions/update
// @access  Private
router.post('/update', async (req, res) => {
  try {
    const { planId } = req.body;

    if (!planId || !SUBSCRIPTION_PLANS[planId]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription plan'
      });
    }

    const user = await User.findById(req.user.userId);
    
    if (!user || !user.subscription?.stripeSubscriptionId) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    // Get current subscription
    const subscription = await stripe.subscriptions.retrieve(
      user.subscription.stripeSubscriptionId
    );

    // Update subscription
    const updatedSubscription = await stripe.subscriptions.update(
      subscription.id,
      {
        items: [{
          id: subscription.items.data[0].id,
          price: SUBSCRIPTION_PLANS[planId].priceId,
        }],
        proration_behavior: 'create_prorations',
      }
    );

    // Update user subscription
    user.subscription.plan = planId;
    user.subscription.status = updatedSubscription.status;
    await user.save();

    res.json({
      success: true,
      message: 'Subscription updated successfully',
      data: {
        newPlan: planId,
        status: updatedSubscription.status
      }
    });

  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update subscription'
    });
  }
});

// @desc    Handle Stripe webhooks
// @route   POST /api/subscriptions/webhook
// @access  Public (Stripe webhook)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object);
        break;
      
      case 'customer.subscription.deleted':
        await handleSubscriptionCancellation(event.data.object);
        break;
      
      case 'invoice.payment_succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
      
      case 'invoice.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// Webhook handler functions
async function handleSubscriptionUpdate(subscription) {
  try {
    const user = await User.findOne({
      'subscription.stripeSubscriptionId': subscription.id
    });

    if (user) {
      user.subscription.status = subscription.status;
      user.subscription.currentPeriodStart = new Date(subscription.current_period_start * 1000);
      user.subscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
      await user.save();
    }
  } catch (error) {
    console.error('Handle subscription update error:', error);
  }
}

async function handleSubscriptionCancellation(subscription) {
  try {
    const user = await User.findOne({
      'subscription.stripeSubscriptionId': subscription.id
    });

    if (user) {
      user.subscription.status = 'cancelled';
      await user.save();
    }
  } catch (error) {
    console.error('Handle subscription cancellation error:', error);
  }
}

async function handlePaymentSuccess(invoice) {
  try {
    const user = await User.findOne({
      'subscription.stripeCustomerId': invoice.customer
    });

    if (user && user.subscription.status !== 'active') {
      user.subscription.status = 'active';
      await user.save();
    }
  } catch (error) {
    console.error('Handle payment success error:', error);
  }
}

async function handlePaymentFailure(invoice) {
  try {
    const user = await User.findOne({
      'subscription.stripeCustomerId': invoice.customer
    });

    if (user) {
      user.subscription.status = 'past_due';
      await user.save();
    }
  } catch (error) {
    console.error('Handle payment failure error:', error);
  }
}

module.exports = router;
