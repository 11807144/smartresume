import { Router } from 'express';
import Resume from '../models/Resume.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);   // every route below needs login

router.get('/', async (req, res) =>
  res.json(await Resume.find({ userId: req.userId }).sort('-updatedAt')));

router.get('/:id', async (req, res) => {
  const r = await Resume.findOne({ _id: req.params.id, userId: req.userId });
  r ? res.json(r) : res.status(404).json({ error: 'Not found' });
});

router.post('/', async (req, res) =>
  res.status(201).json(await Resume.create({ ...req.body, userId: req.userId })));

router.put('/:id', async (req, res) => {
  const r = await Resume.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { ...req.body, userId: req.userId },
    { new: true });
  r ? res.json(r) : res.status(404).json({ error: 'Not found' });
});

router.delete('/:id', async (req, res) => {
  await Resume.deleteOne({ _id: req.params.id, userId: req.userId });
  res.json({ ok: true });
});

export default router;
