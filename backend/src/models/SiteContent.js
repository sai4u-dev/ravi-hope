import mongoose from 'mongoose';

const SiteContentSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  data: { type: Object, required: true },
}, { timestamps: true });

// SiteContent holds the full editable site data (org, hero, programs, projects, gallery etc.)
// Defaults seeded from frontend/data.js HOPEBRIDGE_DATA

export default mongoose.model('SiteContent', SiteContentSchema);
