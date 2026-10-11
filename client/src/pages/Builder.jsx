import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';
import Preview from '../components/Preview';

const steps = ['personal', 'education', 'experience', 'skills', 'languages', 'certifications', 'summary'];
const LEVELS = ['Native', 'Fluent', 'Advanced', 'Intermediate', 'Basic'];
const empty = {
  title: '', personal: {}, summary: '', education: [], experience: [],
  skills: [], languages: [], certifications: []
};
const box = { display: 'block', width: '100%', margin: '6px 0', padding: 6, boxSizing: 'border-box' };
const clean = (a) => (a || []).map((s) => s.trim()).filter(Boolean);

const FIELDS = {
  education: [['school', 'school'], ['degree', 'degree'], ['start', 'startYear'], ['end', 'endYear']],
  experience: [['company', 'company'], ['role', 'role'], ['start', 'start'], ['end', 'end']]
};
const PERSONAL = [['fullName', 'fullName'], ['email', 'email'], ['phone', 'phone'], ['city', 'city']];

export default function Builder() {
  const { t } = useTranslation();
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const [id, setId] = useState(paramId || null);
  const [step, setStep] = useState(0);
  const [resume, setResume] = useState(empty);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (paramId) {
      api.get(`/resumes/${paramId}`)
        .then((r) => setResume({ ...empty, ...r.data }))
        .catch(() => navigate('/'));
    }
  }, [paramId, navigate]);

  const save = async () => {
    const body = {
      title: resume.title,
      personal: resume.personal,
      summary: resume.summary,
      education: resume.education,
      experience: resume.experience.map((x) => ({ ...x, bullets: clean(x.bullets) })),
      skills: clean(resume.skills),
      languages: resume.languages.filter((l) => l.name),
      certifications: clean(resume.certifications)
    };
    if (id) await api.put(`/resumes/${id}`, body);
    else { const { data } = await api.post('/resumes', body); setId(data._id); }
  };

  const go = async (finish) => {
    try {
      await save();
      if (finish) navigate('/');
      else { setMsg(t('builder.saved')); setStep((s) => Math.min(s + 1, steps.length - 1)); }
    } catch { setMsg(t('builder.saveError')); }
  };

  const setPersonal = (k, v) => setResume({ ...resume, personal: { ...resume.personal, [k]: v } });
  const setItem = (key, i, k, v) => setResume({
    ...resume, [key]: resume[key].map((it, j) => (j === i ? { ...it, [k]: v } : it))
  });
  const addItem = (key) => setResume({ ...resume, [key]: [...resume[key], {}] });
  const removeItem = (key, i) => setResume({ ...resume, [key]: resume[key].filter((_, j) => j !== i) });
  const setLines = (key, text) => setResume({ ...resume, [key]: text.split('\n') });

  const name = steps[step];

  return (
    <div style={{ maxWidth: 1100, margin: '30px auto', padding: '0 16px' }}>
      <h2>{t(`builder.steps.${name}`)} ({step + 1}/{steps.length})</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>

        <div style={{ flex: '1 1 380px' }}>
          <div style={{ marginBottom: 10 }}>
            {steps.map((s, i) => (
              <button key={s} onClick={() => setStep(i)} aria-label={t(`builder.steps.${s}`)}
                style={{ marginInlineEnd: 4, fontWeight: i === step ? 'bold' : 'normal' }}>{i + 1}</button>
            ))}
          </div>

          {name === 'personal' && (
            <div>
              <input style={box} placeholder={t('builder.titlePh')} aria-label={t('builder.titlePh')}
                value={resume.title || ''} onChange={(e) => setResume({ ...resume, title: e.target.value })} />
              {PERSONAL.map(([k, label]) => (
                <input key={k} style={box} placeholder={t(`builder.${label}`)} aria-label={t(`builder.${label}`)}
                  value={resume.personal[k] || ''} onChange={(e) => setPersonal(k, e.target.value)} />
              ))}
            </div>
          )}

          {(name === 'education' || name === 'experience') && (
            <div>
              {resume[name].map((it, i) => (
                <div key={i} style={{ border: '1px solid #ccc', padding: 10, margin: '10px 0' }}>
                  {FIELDS[name].map(([k, label]) => (
                    <input key={k} style={box} placeholder={t(`builder.${label}`)} aria-label={t(`builder.${label}`)}
                      value={it[k] || ''} onChange={(e) => setItem(name, i, k, e.target.value)} />
                  ))}
                  {name === 'experience' && (
                    <textarea style={box} rows={4} placeholder={t('builder.achievements')}
                      aria-label={t('builder.achievements')} value={(it.bullets || []).join('\n')}
                      onChange={(e) => setItem(name, i, 'bullets', e.target.value.split('\n'))} />
                  )}
                  <button onClick={() => removeItem(name, i)}>{t('builder.remove')}</button>
                </div>
              ))}
              <button onClick={() => addItem(name)}>
                {t(name === 'education' ? 'builder.addEducation' : 'builder.addExperience')}
              </button>
            </div>
          )}

          {name === 'skills' && (
            <textarea style={box} rows={10} placeholder={t('builder.skillsPh')} aria-label={t('builder.skillsPh')}
              value={(resume.skills || []).join('\n')} onChange={(e) => setLines('skills', e.target.value)} />
          )}

          {name === 'languages' && (
            <div>
              {resume.languages.map((l, i) => (
                <div key={i} style={{ display: 'flex', gap: 8 }}>
                  <input style={box} placeholder={t('builder.language')} aria-label={t('builder.language')}
                    value={l.name || ''} onChange={(e) => setItem('languages', i, 'name', e.target.value)} />
                  <select style={box} aria-label={t('builder.level')} value={l.level || ''}
                    onChange={(e) => setItem('languages', i, 'level', e.target.value)}>
                    <option value="">{t('builder.level')}</option>
                    {LEVELS.map((x) => <option key={x} value={x}>{t(`builder.levels.${x}`)}</option>)}
                  </select>
                  <button onClick={() => removeItem('languages', i)} aria-label={t('builder.remove')}>x</button>
                </div>
              ))}
              <button onClick={() => addItem('languages')}>{t('builder.addLanguage')}</button>
            </div>
          )}

          {name === 'certifications' && (
            <textarea style={box} rows={8} placeholder={t('builder.certPh')} aria-label={t('builder.certPh')}
              value={(resume.certifications || []).join('\n')} onChange={(e) => setLines('certifications', e.target.value)} />
          )}

          {name === 'summary' && (
            <textarea style={box} rows={8} placeholder={t('builder.summaryPh')} aria-label={t('builder.summaryPh')}
              value={resume.summary || ''} onChange={(e) => setResume({ ...resume, summary: e.target.value })} />
          )}

          <p style={{ color: 'green' }}>{msg}</p>
          <button onClick={() => setStep((s) => Math.max(s - 1, 0))} disabled={step === 0}>{t('builder.back')}</button>{' '}
          {step < steps.length - 1
            ? <button className="primary" onClick={() => go(false)}>{t('builder.saveNext')}</button>
            : <button className="primary" onClick={() => go(true)}>{t('builder.saveFinish')}</button>}{' '}
          <button onClick={() => navigate('/')}>{t('builder.cancel')}</button>
        </div>

        <div style={{ flex: '1 1 380px', direction: 'ltr' }}>
          <Preview resume={resume} />
        </div>
      </div>
    </div>
  );
}

