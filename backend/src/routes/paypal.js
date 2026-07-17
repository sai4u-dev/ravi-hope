import express from 'express';
import Donation from '../models/Donation.js';
import { notifyOwner } from '../utils/notify.js';

const router = express.Router();
const base = () => process.env.PAYPAL_MODE === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

async function getAccessToken() {
  const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
  const res = await fetch(`${base()}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error_description || 'Could not authenticate with PayPal');
  return data.access_token;
}

router.post('/create-order', async (req, res, next) => {
  try {
    const amount = Number(req.body.amount);
    if (!req.body.donorName || !req.body.donorEmail || !amount || amount < 1) {
      return res.status(400).json({ message: 'Valid donor details and amount are required.' });
    }
    const donation = await Donation.create({ ...req.body, amount, status: 'created' });
    const accessToken = await getAccessToken();
    const paypalRes = await fetch(`${base()}/v2/checkout/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          reference_id: String(donation._id),
          description: `${req.body.frequency} funding - ${req.body.purpose}`,
          amount: { currency_code: 'USD', value: amount.toFixed(2) },
        }],
      }),
    });
    const order = await paypalRes.json();
    if (!paypalRes.ok) throw new Error(order.message || 'PayPal order creation failed');
    donation.paypalOrderId = order.id;
    await donation.save();
    res.json({ orderId: order.id, donationId: donation._id });
  } catch (err) { next(err); }
});

router.post('/capture-order', async (req, res, next) => {
  try {
    const { orderId, donationId } = req.body;
    const accessToken = await getAccessToken();
    const paypalRes = await fetch(`${base()}/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    });
    const capture = await paypalRes.json();
    if (!paypalRes.ok) throw new Error(capture.message || 'PayPal capture failed');
    const payerEmail = capture?.payer?.email_address;
    const payerName = capture?.payer?.name?.given_name;
    const captureId = capture?.purchase_units?.[0]?.payments?.captures?.[0]?.id;
    const donation = await Donation.findByIdAndUpdate(donationId, {
      status: 'completed', paypalCaptureId: captureId, paypalPayerEmail: payerEmail, rawPaypalResponse: capture,
    }, { new: true });
    await notifyOwner('New HopeBridge donation received', `<h2>Donation completed</h2><p><b>Name:</b> ${donation?.donorName}</p><p><b>Email:</b> ${donation?.donorEmail}</p><p><b>Amount:</b> $${donation?.amount}</p><p><b>Purpose:</b> ${donation?.purpose}</p>`).catch(console.error);
    res.json({ ok: true, donorName: payerName || donation?.donorName, payerEmail });
  } catch (err) { next(err); }
});

export default router;
