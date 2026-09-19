import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import paypalRoutes from './routes/paypal.js';
import formRoutes from './routes/forms.js';
import visitRoutes from './routes/visits.js';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';
import Admin from './models/Admin.js';
import SiteContent from './models/SiteContent.js';
import { DEFAULT_DATA } from './routes/content.js';

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: false, crossOriginEmbedderPolicy: false }));
// CORS: allow CLIENT_URL and localhost for dev
const allowedOrigins = [CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app') || origin.endsWith('.netlify.app')) return cb(null, true);
    // allow all in dev if no CLIENT_URL set strict
    if (process.env.NODE_ENV !== 'production') return cb(null, true);
    cb(null, CLIENT_URL);
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 600 }));

// Ensure upload dir exists and serve static
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir, { maxAge: '7d' }));
app.use('/public', express.static(path.join(process.cwd(), 'public')));

app.get('/health', (_, res) => res.json({ ok: true, service: 'hopebridge-api', time: new Date().toISOString() }));
app.get('/api/health', (_, res) => res.json({ ok: true, service: 'hopebridge-api' }));

// Public routes
app.use('/api/paypal', paypalRoutes);
app.use('/api/forms', formRoutes);
app.use('/api/visits', visitRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);

// Protected admin routes
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// 404
app.use((req, res) => res.status(404).json({ message: 'Route not found: ' + req.path }));

// Error handler
app.use((err, req, res, next) => {
  console.error('[error]', err.message, err.stack?.split('\n')[1]);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
});

async function seedDefaults() {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const email = (process.env.ADMIN_EMAIL || 'admin@hopebridge.org').toLowerCase();
      const password = process.env.ADMIN_PASSWORD || 'Admin123!';
      const hash = await Admin.hashPassword(password);
      await Admin.create({ email, passwordHash: hash, name: 'Administrator' });
      console.log(`[seed] Default admin created: ${email} / ${password}`);
    }
    const content = await SiteContent.findOne({ key: 'main' });
    if (!content) {
      await SiteContent.create({ key: 'main', data: DEFAULT_DATA });
      console.log('[seed] Default site content seeded');
    }
  } catch (e) {
    console.error('[seed] failed', e.message);
  }
}

async function start() {
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️  MONGODB_URI not set - running without DB (some features disabled)');
    app.listen(PORT, () => console.log(`HopeBridge API (no DB) running on port ${PORT}`));
    return;
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('[db] MongoDB connected');
  await seedDefaults();
  app.listen(PORT, () => console.log(`✅ HopeBridge API running on port ${PORT} — ${CLIENT_URL} allowed`));
}

start().catch(err => {
  console.error('Server failed to start:', err.message);
  process.exit(1);
});
