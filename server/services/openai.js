import OpenAI from 'openai';
import crypto from 'crypto';
import Analysis from '../models/Analysis.js';

const SECTIONS = ['summary', 'education', 'experience', 'skills'];

// fake answers built from the user's own resume, so "Accept" works while testing
function mockFor(data) {
  const out = [];
  const bullet = (data.experience || []).flatMap((x) => x.bullets || []).find(Boolean);
  if (bullet) out.push({
    section: 'experience',
    issue: 'Start with a strong action verb and show a result',
    before: bullet,
    after: `Delivered: ${bullet} (add a number, for example "reduced load time by 30%")`
  });
  if (data.summary) out.push({
    section: 'summary',
    issue: 'Make the summary specific to the job you want',
    before: data.summary,
    after: `${data.summary} Looking for a software engineering role where I can apply my project experience.`
  });
  else out.push({
    section: 'summary',
    issue: 'Add a short summary at the top',
    before: '',
    after: 'Final-year software engineering student with hands-on React and Node.js project experience.'
  });
  return out;
}

const systemPrompt = (lang) => `You are a professional career advisor reviewing a student's resume.
Check four things: 1) clarity and conciseness, 2) action verbs and numbers,
3) skills section relevance and completeness, 4) professional tone.
Write the "issue" and "after" fields in ${lang === 'ar' ? 'Arabic' : 'English'}.
Keep "before" exactly as written in the resume.
Never invent experience, skills or numbers the student did not give.
Return ONLY valid JSON, no extra text, in this format:
{"suggestions":[{"section":"summary|education|experience|skills","issue":"short problem","before":"original text","after":"improved text"}]}
Give 5 to 8 specific suggestions.
Example: {"section":"experience","issue":"No result shown","before":"Worked on a website","after":"Built a 5-page website in React used by 200 students"}`;

export async function getSuggestions(userId, resume, lang) {
  // privacy: name, email and phone are NOT sent
  const { summary, education, experience, skills, languages, certifications } = resume;
  const data = { summary, education, experience, skills, languages, certifications };

  if (process.env.MOCK_AI === 'true') return mockFor(data);

  const inputHash = crypto.createHash('sha256').update(JSON.stringify(data) + lang).digest('hex');
  const cached = await Analysis.findOne({ userId, inputHash });
  if (cached) return cached.suggestions;              // no new API call

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  for (let attempt = 0; attempt < 2; attempt++) {
    const out = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt(lang) },
        { role: 'user', content: JSON.stringify(data) }
      ]
    });
    try {
      const parsed = JSON.parse(out.choices[0].message.content);
      const suggestions = (parsed.suggestions || [])
        .filter((s) => SECTIONS.includes(s.section) && s.after);
      if (suggestions.length) {
        await Analysis.create({ userId, resumeId: resume._id, inputHash, suggestions });
        return suggestions;
      }
    } catch { /* bad JSON, try once more */ }
  }
  throw new Error('AI returned unusable output');
}
