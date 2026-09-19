import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

export function signToken(admin) {
  const payload = { id: admin._id, email: admin.email, role: admin.role };
  const secret = process.env.JWT_SECRET || 'hopebridge_dev_secret_change_me';
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

export function verifyToken(token) {
  const secret = process.env.JWT_SECRET || 'hopebridge_dev_secret_change_me';
  return jwt.verify(token, secret);
}

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const decoded = verifyToken(token);
    const admin = await Admin.findById(decoded.id);
    if (!admin) return res.status(401).json({ message: 'Admin not found' });
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}
