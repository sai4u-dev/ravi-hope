import mongoose from 'mongoose';

const FormSubmissionSchema = new mongoose.Schema({
  type: { type: String, enum: ['contact', 'volunteer', 'newsletter'], required: true },
  name: String,
  fullName: String,
  email: { type: String, trim: true, lowercase: true },
  phone: String,
  country: String,
  subject: String,
  message: String,
  skills: [String],
  availabilityDate: String,
  metadata: Object,
}, { timestamps: true });

export default mongoose.model('FormSubmission', FormSubmissionSchema);
