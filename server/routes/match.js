import { Router } from 'express';
import Resume from '../models/Resume.js';
import Match from '../models/Match.js';
import auth from '../middleware/auth.js';
import { matchResume, toText, yearsOf } from '../services/matcher.js';

const router = Router();
router.use(auth);

router.post('/', async (req, res) => {
  const { resumeId, jobText } = req.body;
  if (!jobText || jobText.trim().length < 50)
    return res.status(400).json({ error: 'Paste a longer job description (at least 50 characters)' });
  const resume = await Resume.findOne({ _id: resumeId, userId: req.userId });
  if (!resume) return res.status(404).json({ error: 'Not found' });

  const r = resume.toObject();
  const result = matchResume(toText(r), jobText, yearsOf(r));
  await Match.create({
    userId: req.userId, resumeId, score: result.score,
    matched: result.matched, missing: result.missing,
    jobSnippet: jobText.trim().slice(0, 80)
  });
  res.json(result);
});

router.get('/history/:resumeId', async (req, res) => {
  const list = await Match.find({ userId: req.userId, resumeId: req.params.resumeId })
    .sort('-createdAt').limit(10).select('score jobSnippet createdAt');
  res.json(list);
});

export default router;
