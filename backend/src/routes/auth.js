import express from 'express';
import Admin from '../models/Admin.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await admin.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken(admin);
    res.json({ token, admin: { id: admin._id, email: admin.email, name: admin.name } });
  } catch (err) { next(err); }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  res.json({ admin: { id: req.admin._id, email: req.admin.email, name: req.admin.name } });
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Both passwords required' });
    const ok = await req.admin.comparePassword(currentPassword);
    if (!ok) return res.status(401).json({ message: 'Current password incorrect' });
    if (newPassword.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });
    req.admin.passwordHash = await Admin.hashPassword(newPassword);
    await req.admin.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// POST /api/auth/seed  - one-time init if no admin exists, or protected creation
router.post('/seed', async (req, res, next) => {
  try {
    const count = await Admin.countDocuments();
    if (count > 0) {
      // if already have admin, require auth to create more
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : null;
      if (!token) return res.status(403).json({ message: 'Admin already exists. Login to create more.' });
      // verify
      const { verifyToken } = await import('../middleware/auth.js');
      try { verifyToken(token); } catch { return res.status(401).json({ message: 'Invalid token' }); }
    }
    const email = (req.body.email || process.env.ADMIN_EMAIL || 'admin@hopebridge.org').toLowerCase();
    const password = req.body.password || process.env.ADMIN_PASSWORD || 'Admin123!';
    const name = req.body.name || 'Administrator';
    let admin = await Admin.findOne({ email });
    if (admin) return res.status(400).json({ message: 'Admin with this email already exists' });
    const hash = await Admin.hashPassword(password);
    admin = await Admin.create({ email, passwordHash: hash, name });
    res.status(201).json({ ok: true, admin: { email: admin.email, name: admin.name } });
  } catch (err) { next(err); }
});

export default router;
