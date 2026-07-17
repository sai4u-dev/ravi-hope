import express from 'express';
import Visit from '../models/Visit.js';
import { notifyOwner } from '../utils/notify.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const visit = await Visit.create({
      path: req.body.path,
      title: req.body.title,
      referrer: req.body.referrer,
      timezone: req.body.timezone,
      ip: req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    await notifyOwner('New HopeBridge website visit', `<h2>New website visit</h2><p><b>Page:</b> ${visit.path}</p><p><b>Referrer:</b> ${visit.referrer || 'Direct'}</p><p><b>IP:</b> ${visit.ip}</p><p><b>Time:</b> ${visit.createdAt}</p>`).catch(console.error);
    res.status(201).json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
