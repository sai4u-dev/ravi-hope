import mongoose from 'mongoose';

const VisitSchema = new mongoose.Schema({
  path: String,
  title: String,
  referrer: String,
  timezone: String,
  ip: String,
  userAgent: String,
}, { timestamps: true });

export default mongoose.model('Visit', VisitSchema);
