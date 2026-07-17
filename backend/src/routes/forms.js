import express from 'express';
import FormSubmission from '../models/FormSubmission.js';
import { notifyOwner } from '../utils/notify.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const doc = await FormSubmission.create(req.body);
    await notifyOwner(`New ${doc.type} submission`, `<h2>New ${doc.type} submission</h2><pre>${JSON.stringify(req.body, null, 2)}</pre>`).catch(console.error);
    res.status(201).json({ ok: true, id: doc._id });
  } catch (err) { next(err); }
});

export default router;
