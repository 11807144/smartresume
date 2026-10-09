import { Router } from 'express';
import PDFDocument from 'pdfkit';
import Resume from '../models/Resume.js';
import auth from '../middleware/auth.js';

const router = Router();

const THEMES = {
  classic: { accent: '#111111', font: 'Times-Roman', bold: 'Times-Bold' },
  modern: { accent: '#0f766e', font: 'Helvetica', bold: 'Helvetica-Bold' }
};

router.get('/:id', auth, async (req, res) => {
  const r = await Resume.findOne({ _id: req.params.id, userId: req.userId });
  if (!r) return res.status(404).json({ error: 'Not found' });

  const th = THEMES[req.query.template] || THEMES.classic;
  const p = r.personal || {};
  const fileName = (p.fullName || 'resume').replace(/[^\w-]+/g, '_');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}_resume.pdf"`);
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(res);

  const heading = (t) => {
    doc.moveDown(0.8).font(th.bold).fontSize(12).fillColor(th.accent).text(t.toUpperCase());
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(th.accent).lineWidth(0.5).stroke();
    doc.moveDown(0.3).fillColor('#000000');
  };
  const body = (t) => doc.font(th.font).fontSize(10.5).fillColor('#000000').text(t);
  const dates = (x) => [x.start, x.end].filter(Boolean).join(' - ');

  doc.font(th.bold).fontSize(22).fillColor(th.accent).text(p.fullName || '');
  doc.font(th.font).fontSize(10).fillColor('#444444')
    .text([p.email, p.phone, p.city].filter(Boolean).join('  |  '));

  if (r.summary) { heading('Summary'); body(r.summary); }

  if (r.experience?.length) {
    heading('Experience');
    r.experience.forEach((x) => {
      doc.font(th.bold).fontSize(11).fillColor('#000000').text([x.role, x.company].filter(Boolean).join(' - '));
      doc.font(th.font).fontSize(9.5).fillColor('#555555').text(dates(x));
      (x.bullets || []).filter(Boolean).forEach((b) =>
        doc.font(th.font).fillColor('#000000').fontSize(10.5).text('\u2022 ' + b, { indent: 10 }));
      doc.moveDown(0.4);
    });
  }

  if (r.education?.length) {
    heading('Education');
    r.education.forEach((x) => {
      doc.font(th.bold).fontSize(10.5).fillColor('#000000').text([x.degree, x.school].filter(Boolean).join(' - '));
      doc.font(th.font).fontSize(9.5).fillColor('#555555').text(dates(x));
      doc.moveDown(0.3);
    });
  }

  if (r.skills?.length) { heading('Skills'); body(r.skills.join(', ')); }

  const langs = (r.languages || []).filter((l) => l.name);
  if (langs.length) {
    heading('Languages');
    body(langs.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(', '));
  }

  if (r.certifications?.length) {
    heading('Certifications');
    r.certifications.forEach((c) => body('\u2022 ' + c));
  }

  doc.end();
});

export default router;
