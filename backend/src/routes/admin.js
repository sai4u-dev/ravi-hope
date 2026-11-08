import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Donation from '../models/Donation.js';
import FormSubmission from '../models/FormSubmission.js';
import Visit from '../models/Visit.js';
import SiteContent from '../models/SiteContent.js';

const router = express.Router();

router.use(requireAuth);

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [donationCount, donationTotal, formCount, visitCount, completedDonations] = await Promise.all([
      Donation.countDocuments(),
      Donation.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      FormSubmission.countDocuments(),
      Visit.countDocuments(),
      Donation.countDocuments({ status: 'completed' }),
    ]);
    const totalAmount = donationTotal[0]?.total || 0;
    // last 7 days donations
    const last7 = await Donation.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, amount: { $sum: '$amount' } } },
      { $sort: { _id: 1 } }
    ]);
    res.json({
      donations: { total: donationCount, completed: completedDonations, totalAmount },
      forms: formCount,
      visits: visitCount,
      last7Days: last7,
    });
  } catch (err) { next(err); }
});

// Donations CRUD
router.get('/donations', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const [items, total] = await Promise.all([
      Donation.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Donation.countDocuments(),
    ]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) { next(err); }
});

router.get('/donations/:id', async (req, res, next) => {
  try {
    const item = await Donation.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

// Forms
router.get('/forms', async (req, res, next) => {
  try {
    const type = req.query.type; // contact/volunteer
    const filter = type ? { type } : {};
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const [items, total] = await Promise.all([
      FormSubmission.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      FormSubmission.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) { next(err); }
});

router.delete('/forms/:id', async (req, res, next) => {
  try {
    await FormSubmission.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Visits
router.get('/visits', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const [items, total] = await Promise.all([
      Visit.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Visit.countDocuments(),
    ]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) { next(err); }
});

// Content quick stats
router.get('/content-info', async (req, res, next) => {
  try {
    const doc = await SiteContent.findOne({ key: 'main' });
    res.json({ hasContent: !!doc, updatedAt: doc?.updatedAt });
  } catch (err) { next(err); }
});

export default router;
