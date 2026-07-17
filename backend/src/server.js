import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import paypalRoutes from './routes/paypal.js';
import formRoutes from './routes/forms.js';
import visitRoutes from './routes/visits.js';

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

app.get('/health', (_, res) => res.json({ ok: true, service: 'hopebridge-api' }));
app.use('/api/paypal', paypalRoutes);
app.use('/api/forms', formRoutes);
app.use('/api/visits', visitRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(PORT, () => console.log(`HopeBridge API running on port ${PORT}`));
}

start().catch(err => {
  console.error('Server failed to start:', err.message);
  process.exit(1);
});
