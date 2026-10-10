import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
import Analysis from '../models/Analysis.js';
import Match from '../models/Match.js';
import auth from '../middleware/auth.js';

const router = Router();
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password || password.length < 8)
    return res.status(400).json({ error: 'Email and a password of 8+ characters are required' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ error: 'Email already used' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json({ token: sign(user) });
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  const ok = user && await bcrypt.compare(req.body.password || '', user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: sign(user) });
});

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('name email language');
  res.json(user);
});

// delete the account and ALL the user's data
router.delete('/me', auth, async (req, res) => {
  await Promise.all([
    Resume.deleteMany({ userId: req.userId }),
    Analysis.deleteMany({ userId: req.userId }),
    Match.deleteMany({ userId: req.userId })
  ]);
  await User.findByIdAndDelete(req.userId);
  res.json({ ok: true });
});

export default router;
