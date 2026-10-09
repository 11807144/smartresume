import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Resume from '../models/Resume.js';
import auth from '../middleware/auth.js';
import { getSuggestions } from '../services/openai.js';

const router = Router();
const limiter = rateLimit({ windowMs: 60 * 1000, limit: 10 });

router.post('/analyze', auth, limiter, async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.body.resumeId, userId: req.userId });
    if (!resume) return res.status(404).json({ error: 'Not found' });
    const lang = req.body.lang === 'ar' ? 'ar' : 'en';
    res.json({ suggestions: await getSuggestions(req.userId, resume.toObject(), lang) });
  } catch (e) {
    console.error(e.message);   // never log resume text
    res.status(502).json({ error: 'AI service failed, please try again' });
  }
});

export default router;
