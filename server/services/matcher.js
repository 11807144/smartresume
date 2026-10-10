const SKILLS = ['javascript', 'typescript', 'react', 'node.js', 'express', 'mongodb', 'sql', 'mysql',
  'python', 'java', 'c#', 'c++', 'html', 'css', 'git', 'github', 'docker', 'aws', 'rest api', 'figma',
  'agile', 'scrum', 'excel', 'power bi', 'communication', 'teamwork', 'leadership',
  'problem solving', 'marketing', 'seo', 'data analysis', 'machine learning', 'testing', 'linux'];

const STOP = new Set(['the', 'and', 'for', 'with', 'you', 'are', 'will', 'our', 'your', 'have', 'has', 'that',
  'this', 'from', 'who', 'able', 'work', 'team', 'experience', 'years', 'role', 'job', 'must', 'should',
  'can', 'all', 'any', 'not', 'but', 'more', 'than', 'also', 'such', 'other', 'their', 'they', 'been', 'using']);

// different ways to write the same skill
const SYN = [
  [/\bnode\s?js\b/g, 'node.js'],
  [/\bnode\b(?!\.js)/g, 'node.js'],
  [/\breact\.?js\b/g, 'react'],
  [/\bexpress\.?js\b/g, 'express'],
  [/(?<![\w.])js\b/g, 'javascript'],
  [/(?<![\w.])ts\b/g, 'typescript'],
  [/\bmongo\b/g, 'mongodb'],
  [/\bpostgres(?:ql)?\b/g, 'sql'],
  [/\bml\b/g, 'machine learning'],
  [/\bproblem[- ]solving\b/g, 'problem solving'],
  [/\bcommunication skills\b/g, 'communication'],
  [/\bteam ?work\b/g, 'teamwork'],
  [/\brest(?:ful)? apis?\b/g, 'rest api']
];
const norm = (t) => SYN.reduce((s, [re, to]) => s.replace(re, to), String(t || '').toLowerCase());

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (text, k) => new RegExp('(^|[^a-z0-9])' + esc(k) + '([^a-z0-9]|$)').test(text);

export function toText(r) {
  return [r.summary, ...(r.skills || []), ...(r.certifications || []),
    ...(r.education || []).map((e) => `${e.degree} ${e.school}`),
    ...(r.experience || []).flatMap((x) => [x.role, x.company, ...(x.bullets || [])])].join(' ');
}

export function yearsOf(r) {
  const y = (s) => { const m = String(s || '').match(/\d{4}/); return m ? +m[0] : new Date().getFullYear(); };
  return (r.experience || []).reduce((a, x) => a + Math.max(0, y(x.end) - y(x.start)), 0);
}

export function matchResume(resumeRaw, jobRaw, resumeYears = 0) {
  const resumeText = norm(resumeRaw);
  const jobText = norm(jobRaw);

  // split the job text: before / after the word "preferred" (or similar)
  const cut = jobText.search(/preferred|nice to have|bonus|a plus/);
  const reqPart = cut === -1 ? jobText : jobText.slice(0, cut);
  const prefPart = cut === -1 ? '' : jobText.slice(cut);
  const req = SKILLS.filter((k) => has(reqPart, k));
  const pref = SKILLS.filter((k) => has(prefPart, k) && !req.includes(k));
  const all = [...req, ...pref];
  const ratio = (list) => (list.length ? list.filter((k) => has(resumeText, k)).length / list.length : 1);

  // job-specific words: the 15 most frequent useful words in the job text
  const freq = {};
  (jobText.match(/[a-z]{4,}/g) || [])
    .filter((w) => !STOP.has(w)).forEach((w) => { freq[w] = (freq[w] || 0) + 1; });
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 15).map((e) => e[0]);
  const kwRatio = top.length ? top.filter((w) => has(resumeText, w)).length / top.length : 1;

  // years of experience
  const m = jobText.match(/(\d+)\+?\s*(?:years|yrs)/);
  const need = m ? +m[1] : 0;
  const yearsRatio = need ? Math.min(1, resumeYears / need) : 1;

  // weights: required 50 (70 if no preferred part), preferred 20, keywords 20, years 10
  let wReq = 70, wPref = 0, wKw = 20;
  if (all.length === 0) { wReq = 0; wKw = 90; }       // no known skills in the job text
  else if (pref.length) { wReq = 50; wPref = 20; }

  const b = {
    required: wReq * ratio(req), preferred: wPref * ratio(pref),
    keywords: wKw * kwRatio, years: 10 * yearsRatio
  };
  return {
    score: Math.round(b.required + b.preferred + b.keywords + b.years),
    matched: all.filter((k) => has(resumeText, k)),
    missing: all.filter((k) => !has(resumeText, k)),
    breakdown: Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round(v)])),
    weights: { required: wReq, preferred: wPref, keywords: wKw, years: 10 },
    recognized: all.length
  };
}
