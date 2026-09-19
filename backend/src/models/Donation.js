import mongoose from 'mongoose';

const DonationSchema = new mongoose.Schema({
  donorName: { type: String, required: true, trim: true },
  countryCode: { type: String, trim: true },
  donorPhone: { type: String, trim: true },
  donorEmail: { type: String, required: true, trim: true, lowercase: true },
  amount: { type: Number, required: true, min: 1 },
  currency: { type: String, default: 'USD' },
  frequency: { type: String, enum: ['one-time', 'monthly', 'yearly'], default: 'one-time' },
  purpose: { type: String, default: 'General Fund' },
  paypalOrderId: String,
  paypalCaptureId: String,
  paypalPayerEmail: String,
  paypalSubscriptionId: String,
  paypalPlanId: String,
  status: { type: String, enum: ['created', 'completed', 'failed', 'active', 'cancelled'], default: 'created' },
  rawPaypalResponse: Object,
  paypalWebhookVerified: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Donation', DonationSchema);
