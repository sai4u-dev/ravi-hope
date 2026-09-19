import express from 'express';
import Donation from '../models/Donation.js';
import { notifyOwner } from '../utils/notify.js';
import { getAccessToken, paypalBase, verifyWebhookSignature, createBillingPlan } from '../utils/paypal.js';

const router = express.Router();

// Helper to validate donation payload
function validateDonationBody(body) {
  const amount = Number(body.amount);
  if (!body.donorName || !body.donorEmail || !amount || amount < 1) {
    return 'Valid donor name, email and amount (>= $1) are required.';
  }
  if (!/^\S+@\S+\.\S+$/.test(body.donorEmail)) return 'Invalid donor email';
  if (amount > 100000) return 'Amount too large, please contact us for major gifts.';
  return null;
}

// POST /api/paypal/create-order  - One-time payment
router.post('/create-order', async (req, res, next) => {
  try {
    const errMsg = validateDonationBody(req.body);
    if (errMsg) return res.status(400).json({ message: errMsg });

    const amount = Number(req.body.amount);
    const frequency = req.body.frequency || 'one-time';
    const currency = (req.body.currency || 'USD').toUpperCase();

    // For recurring, we inform frontend to use subscription flow, but still allow one-time order
    const donation = await Donation.create({
      donorName: req.body.donorName,
      countryCode: req.body.countryCode || '',
      donorPhone: req.body.donorPhone || '',
      donorEmail: req.body.donorEmail.toLowerCase(),
      amount,
      currency,
      frequency,
      purpose: req.body.purpose || 'General Fund',
      status: 'created',
    });

    const accessToken = await getAccessToken();
    const paypalRes = await fetch(`${paypalBase()}/v2/checkout/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          reference_id: String(donation._id),
          custom_id: String(donation._id),
          description: `${frequency} • ${req.body.purpose} • HopeBridge`,
          amount: { currency_code: currency, value: amount.toFixed(2) },
        }],
        application_context: {
          brand_name: 'HopeBridge International',
          shipping_preference: 'NO_SHIPPING',
          user_action: 'PAY_NOW',
        }
      }),
    });
    const order = await paypalRes.json();
    if (!paypalRes.ok) {
      await Donation.findByIdAndUpdate(donation._id, { status: 'failed', rawPaypalResponse: order });
      throw new Error(order?.details?.[0]?.description || order.message || 'PayPal order creation failed');
    }
    donation.paypalOrderId = order.id;
    await donation.save();
    res.json({ orderId: order.id, donationId: donation._id });
  } catch (err) { next(err); }
});

// POST /api/paypal/capture-order
router.post('/capture-order', async (req, res, next) => {
  try {
    const { orderId, donationId } = req.body;
    if (!orderId || !donationId) return res.status(400).json({ message: 'orderId and donationId required' });
    const accessToken = await getAccessToken();
    const paypalRes = await fetch(`${paypalBase()}/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    });
    const capture = await paypalRes.json();
    if (!paypalRes.ok) {
      await Donation.findByIdAndUpdate(donationId, { status: 'failed', rawPaypalResponse: capture });
      throw new Error(capture.message || capture?.details?.[0]?.description || 'PayPal capture failed');
    }
    const payerEmail = capture?.payer?.email_address;
    const payerName = capture?.payer?.name ? `${capture.payer.name.given_name || ''} ${capture.payer.name.surname || ''}`.trim() : undefined;
    const captureId = capture?.purchase_units?.[0]?.payments?.captures?.[0]?.id;
    const donation = await Donation.findByIdAndUpdate(donationId, {
      status: 'completed', paypalCaptureId: captureId, paypalPayerEmail: payerEmail, rawPaypalResponse: capture, paypalWebhookVerified: true
    }, { new: true });
    if (donation) {
      await notifyOwner('New HopeBridge donation received', `<h2>Donation completed ✅</h2><p><b>Name:</b> ${donation.donorName}</p><p><b>Email:</b> ${donation.donorEmail}</p><p><b>Amount:</b> $${donation.amount} ${donation.currency}</p><p><b>Purpose:</b> ${donation.purpose}</p><p><b>Frequency:</b> ${donation.frequency}</p><p><b>PayPal Order:</b> ${orderId}</p><p><b>Capture:</b> ${captureId}</p>`).catch(console.error);
    }
    res.json({ ok: true, donorName: payerName || donation?.donorName, payerEmail, captureId });
  } catch (err) { next(err); }
});

// POST /api/paypal/create-subscription - For monthly/yearly recurring via PayPal Subscriptions
// Requires PayPal Subscriptions API - create billing plan on fly or use env plan IDs
router.post('/create-subscription', async (req, res, next) => {
  try {
    const errMsg = validateDonationBody(req.body);
    if (errMsg) return res.status(400).json({ message: errMsg });
    const amount = Number(req.body.amount);
    const frequency = req.body.frequency;
    if (!['monthly', 'yearly'].includes(frequency)) return res.status(400).json({ message: 'Frequency must be monthly or yearly for subscriptions' });

    // Try to use pre-configured plan IDs if provided
    let planId = null;
    if (frequency === 'monthly' && process.env.PAYPAL_PLAN_MONTHLY) planId = process.env.PAYPAL_PLAN_MONTHLY;
    if (frequency === 'yearly' && process.env.PAYPAL_PLAN_YEARLY) planId = process.env.PAYPAL_PLAN_YEARLY;

    // If no pre-configured plan, create one dynamically (requires product creation)
    if (!planId) {
      try {
        const plan = await createBillingPlan({ name: req.body.purpose || 'General Fund', amount, frequency });
        planId = plan.id;
      } catch (e) {
        // fallback: tell frontend to use order flow and inform user
        return res.status(500).json({ message: 'Recurring plans not yet configured. Please use one-time and contact us for recurring setup. Detail: ' + e.message });
      }
    }

    const donation = await Donation.create({
      donorName: req.body.donorName,
      donorEmail: req.body.donorEmail.toLowerCase(),
      donorPhone: req.body.donorPhone || '',
      countryCode: req.body.countryCode || '',
      amount,
      currency: 'USD',
      frequency,
      purpose: req.body.purpose || 'General Fund',
      status: 'created',
      paypalPlanId: planId,
    });

    const accessToken = await getAccessToken();
    const subRes = await fetch(`${paypalBase()}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plan_id: planId,
        quantity: '1',
        subscriber: {
          name: { given_name: req.body.donorName.split(' ')[0] || req.body.donorName, surname: req.body.donorName.split(' ').slice(1).join(' ') || '' },
          email_address: req.body.donorEmail,
        },
        application_context: {
          brand_name: 'HopeBridge International',
          shipping_preference: 'NO_SHIPPING',
          user_action: 'SUBSCRIBE_NOW',
          return_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/success`,
          cancel_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/cancel`,
        },
        custom_id: String(donation._id),
      }),
    });
    const sub = await subRes.json();
    if (!subRes.ok) throw new Error(sub.message || 'PayPal subscription creation failed');
    donation.paypalSubscriptionId = sub.id;
    await donation.save();
    res.json({ subscriptionId: sub.id, donationId: donation._id, approveUrl: sub.links?.find(l => l.rel === 'approve')?.href });
  } catch (err) { next(err); }
});

// POST /api/paypal/webhook - PayPal webhook endpoint (verify + update donation)
router.post('/webhook', express.json({ type: '*/*' }), async (req, res, next) => {
  try {
    const rawBody = JSON.stringify(req.body);
    const verification = await verifyWebhookSignature(req.headers, rawBody);
    const event = req.body;
    const eventType = event.event_type;

    // Helpful logging
    console.log('[paypal-webhook]', eventType, verification.verified ? 'verified' : 'NOT verified - ' + (verification.reason || verification.error));

    // Handle relevant events
    // PAYMENT.CAPTURE.COMPLETED, CHECKOUT.ORDER.APPROVED, BILLING.SUBSCRIPTION.ACTIVATED, PAYMENT.SALE.COMPLETED
    try {
      if (eventType === 'PAYMENT.CAPTURE.COMPLETED' || eventType === 'CHECKOUT.ORDER.COMPLETED') {
        const resource = event.resource;
        const customId = resource.custom_id || resource.purchase_units?.[0]?.reference_id;
        const captureId = resource.id;
        if (customId) {
          await Donation.findByIdAndUpdate(customId, { status: 'completed', paypalCaptureId: captureId, rawPaypalResponse: event, paypalWebhookVerified: verification.verified });
          await notifyOwner('PayPal webhook: donation captured', `<p>Capture ${captureId} for donation ${customId}</p><pre>${JSON.stringify(event, null, 2)}</pre>`).catch(()=>{});
        }
      } else if (eventType === 'BILLING.SUBSCRIPTION.ACTIVATED' || eventType === 'BILLING.SUBSCRIPTION.CREATED') {
        const subId = event.resource.id;
        const customId = event.resource.custom_id;
        if (customId) {
          await Donation.findByIdAndUpdate(customId, { status: 'active', paypalSubscriptionId: subId, rawPaypalResponse: event, paypalWebhookVerified: verification.verified });
        }
      } else if (eventType === 'BILLING.SUBSCRIPTION.CANCELLED' || eventType === 'BILLING.SUBSCRIPTION.SUSPENDED') {
        const subId = event.resource.id;
        await Donation.findOneAndUpdate({ paypalSubscriptionId: subId }, { status: 'cancelled', rawPaypalResponse: event });
      } else if (eventType === 'PAYMENT.SALE.COMPLETED' && event.resource.billing_agreement_id) {
        // recurring payment
        const subId = event.resource.billing_agreement_id;
        const donation = await Donation.findOne({ paypalSubscriptionId: subId });
        if (donation) {
          // create a new donation record for each recurring payment? Or update - for now notify
          await notifyOwner('Recurring donation received', `<p>Recurring $${event.resource.amount?.total} from ${donation.donorEmail}</p>`).catch(()=>{});
        }
      }
    } catch (inner) { console.error('webhook handling inner error', inner); }

    res.json({ received: true, verified: verification.verified });
  } catch (err) { next(err); }
});

// GET /api/paypal/config  - public config for frontend (client id, mode)
router.get('/config', (req, res) => {
  res.json({
    clientId: process.env.PAYPAL_CLIENT_ID || '',
    mode: process.env.PAYPAL_MODE || 'sandbox',
    currency: 'USD',
    hasPlans: !!(process.env.PAYPAL_PLAN_MONTHLY || process.env.PAYPAL_PLAN_YEARLY),
  });
});

// POST /api/paypal/verify-order - optional server-side verification after client capture
router.post('/verify-order', async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: 'orderId required' });
    const token = await getAccessToken();
    const r = await fetch(`${paypalBase()}/v2/checkout/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const order = await r.json();
    if (!r.ok) throw new Error(order.message || 'Failed to fetch order');
    res.json({ status: order.status, order });
  } catch (err) { next(err); }
});

export default router;
