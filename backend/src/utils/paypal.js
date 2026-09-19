const base = () => process.env.PAYPAL_MODE === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

export function paypalBase() { return base(); }

export async function getAccessToken() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error('PayPal credentials not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET');
  }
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

export async function verifyWebhookSignature(headers, rawBody) {
  // PayPal webhook verification - call /v1/notifications/verify-webhook-signature
  // Requires webhookId configured
  try {
    if (!process.env.PAYPAL_WEBHOOK_ID) return { verified: false, reason: 'PAYPAL_WEBHOOK_ID not set, skipping verification' };
    const token = await getAccessToken();
    const res = await fetch(`${base()}/v1/notifications/verify-webhook-signature`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transmission_id: headers['paypal-transmission-id'],
        transmission_time: headers['paypal-transmission-time'],
        cert_id: headers['paypal-cert-id'],
        auth_algo: headers['paypal-auth-algo'],
        transmission_sig: headers['paypal-transmission-sig'],
        webhook_id: process.env.PAYPAL_WEBHOOK_ID,
        webhook_event: JSON.parse(rawBody),
      }),
    });
    const data = await res.json();
    return { verified: data.verification_status === 'SUCCESS', data };
  } catch (e) {
    return { verified: false, error: e.message };
  }
}

export async function createBillingPlan({ name, amount, frequency }) {
  // Create a billing plan for subscriptions (PayPal Catalog Products + Plans)
  const token = await getAccessToken();
  // Step 1: create product
  const productRes = await fetch(`${base()}/v1/catalogs/products`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: `HopeBridge ${name}`,
      description: `Donation plan: ${name}`,
      type: 'SERVICE',
      category: 'CHARITY',
    }),
  });
  const product = await productRes.json();
  if (!productRes.ok) throw new Error(product.message || 'Failed to create PayPal product');

  const interval = frequency === 'yearly' ? 'YEAR' : 'MONTH';
  const planRes = await fetch(`${base()}/v1/billing/plans`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      product_id: product.id,
      name: `${name} - $${amount} ${frequency}`,
      description: `Recurring donation ${frequency} $${amount}`,
      billing_cycles: [{
        frequency: { interval_unit: interval, interval_count: 1 },
        tenure_type: 'REGULAR',
        sequence: 1,
        total_cycles: 0,
        pricing_scheme: { fixed_price: { value: amount.toFixed(2), currency_code: 'USD' } }
      }],
      payment_preferences: {
        auto_bill_outstanding: true,
        payment_failure_threshold: 3,
      }
    }),
  });
  const plan = await planRes.json();
  if (!planRes.ok) throw new Error(plan.message || 'Failed to create PayPal billing plan');
  return plan;
}
