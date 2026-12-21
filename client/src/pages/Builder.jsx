import { useEffect, useRef, useState } from 'react';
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
  const [msg, setMsg] = useState(null);

  const [template, setTemplate] = useState('classic');
  const [accentColor, setAccentColor] = useState('#1d4ed8');
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'

  const isFirstRender = useRef(true);
  const skipNextAutoSave = useRef(false);

  useEffect(() => {
    if (paramId) {
      skipNextAutoSave.current = true;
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
    if (id) {
      await api.put(`/resumes/${id}`, body);
    } else {
      const { data } = await api.post('/resumes', body);
      setId(data._id);
    }
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (skipNextAutoSave.current) {
      skipNextAutoSave.current = false;
      return;
    }

    const hasContent =
      Boolean(resume.title?.trim()) ||
      Boolean(resume.personal?.fullName?.trim()) ||
      Boolean(resume.summary?.trim()) ||
      (resume.skills || []).length > 0 ||
      (resume.experience || []).length > 0 ||
      (resume.education || []).length > 0 ||
      (resume.languages || []).length > 0 ||
      (resume.certifications || []).length > 0;

    if (!hasContent) return;

    const timer = setTimeout(async () => {
      try {
        setSaveStatus('saving');
        await save();
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [resume]);

  const go = async (finish) => {
    try {
      setSaveStatus('saving');
      await save();
      setSaveStatus('saved');
      if (finish) navigate('/');
      else {
        setMsg({ text: t('builder.saved'), error: false });
        setStep((s) => Math.min(s + 1, steps.length - 1));
      }
    } catch {
      setSaveStatus('error');
      setMsg({ text: t('builder.saveError'), error: true });
    }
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
    <div className="page wide">
      <h2 className="no-print">{t(`builder.steps.${name}`)} ({step + 1}/{steps.length})</h2>

      <div className="stepper">
        {steps.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            aria-label={t(`builder.steps.${s}`)}
            aria-current={i === step ? 'step' : undefined}
            className={'step' + (i === step ? ' active' : i < step ? ' done' : '')}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="layout">
        <div className="card form">
          {name === 'personal' && (
            <div>
              <input
                placeholder={t('builder.titlePh')}
                aria-label={t('builder.titlePh')}
                value={resume.title || ''}
                onChange={(e) => setResume({ ...resume, title: e.target.value })}
              />
              {PERSONAL.map(([k, label]) => (
                <input
                  key={k}
                  placeholder={t(`builder.${label}`)}
                  aria-label={t(`builder.${label}`)}
                  value={resume.personal[k] || ''}
                  onChange={(e) => setPersonal(k, e.target.value)}
                />
              ))}
            </div>
          )}

          {(name === 'education' || name === 'experience') && (
            <div>
              {resume[name].map((it, i) => (
                <div key={i} className="item">
                  {FIELDS[name].map(([k, label]) => (
                    <input
                      key={k}
                      placeholder={t(`builder.${label}`)}
                      aria-label={t(`builder.${label}`)}
                      value={it[k] || ''}
                      onChange={(e) => setItem(name, i, k, e.target.value)}
                    />
                  ))}
                  {name === 'experience' && (
                    <textarea
                      rows={4}
                      placeholder={t('builder.achievements')}
                      aria-label={t('builder.achievements')}
                      value={(it.bullets || []).join('\n')}
                      onChange={(e) => setItem(name, i, 'bullets', e.target.value.split('\n'))}
                    />
                  )}
                  <button className="danger" onClick={() => removeItem(name, i)}>{t('builder.remove')}</button>
                </div>
              ))}
              <button onClick={() => addItem(name)}>
                {t(name === 'education' ? 'builder.addEducation' : 'builder.addExperience')}
              </button>
            </div>
          )}

          {name === 'skills' && (
            <textarea
              rows={10}
              placeholder={t('builder.skillsPh')}
              aria-label={t('builder.skillsPh')}
              value={(resume.skills || []).join('\n')}
              onChange={(e) => setLines('skills', e.target.value)}
            />
          )}

          {name === 'languages' && (
            <div>
              {resume.languages.map((l, i) => (
                <div key={i} className="lang-row">
                  <input
                    placeholder={t('builder.language')}
                    aria-label={t('builder.language')}
                    value={l.name || ''}
                    onChange={(e) => setItem('languages', i, 'name', e.target.value)}
                  />
                  <select
                    aria-label={t('builder.level')}
                    value={l.level || ''}
                    onChange={(e) => setItem('languages', i, 'level', e.target.value)}
                  >
                    <option value="">{t('builder.level')}</option>
                    {LEVELS.map((x) => (
                      <option key={x} value={x}>{t(`builder.levels.${x}`)}</option>
                    ))}
                  </select>
                  <button
                    className="danger"
                    onClick={() => removeItem('languages', i)}
                    aria-label={t('builder.remove')}
                  >
                    x
                  </button>
                </div>
              ))}
              <button onClick={() => addItem('languages')}>{t('builder.addLanguage')}</button>
            </div>
          )}

          {name === 'certifications' && (
            <textarea
              rows={8}
              placeholder={t('builder.certPh')}
              aria-label={t('builder.certPh')}
              value={(resume.certifications || []).join('\n')}
              onChange={(e) => setLines('certifications', e.target.value)}
            />
          )}

          {name === 'summary' && (
            <textarea
              rows={8}
              placeholder={t('builder.summaryPh')}
              aria-label={t('builder.summaryPh')}
              value={resume.summary || ''}
              onChange={(e) => setResume({ ...resume, summary: e.target.value })}
            />
          )}

          {msg && <p className={msg.error ? 'error' : 'ok'}>{msg.text}</p>}

          <div className="actions">
            <button onClick={() => setStep((s) => Math.max(s - 1, 0))} disabled={step === 0}>
              {t('builder.back')}
            </button>
            {step < steps.length - 1
              ? <button className="primary" onClick={() => go(false)}>{t('builder.saveNext')}</button>
              : <button className="primary" onClick={() => go(true)}>{t('builder.saveFinish')}</button>}
            <button onClick={() => navigate('/')}>{t('builder.cancel')}</button>
          </div>
        </div>

        <div className="preview-wrap">
          <div
            className="no-print"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
              gap: 8,
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select value={template} onChange={(e) => setTemplate(e.target.value)}>
                <option value="classic">Classic</option>
                <option value="modern">Modern</option>
              </select>
              <input
                type="color"
                aria-label="Accent color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
              />
              <button
                type="button"
                className="primary"
                onClick={() => window.print()}
              >
                Export PDF
              </button>
            </div>

            <span style={{ fontSize: 12, fontWeight: 600 }}>
              {saveStatus === 'saving' && 'جارٍ الحفظ...'}
              {saveStatus === 'saved' && 'تم الحفظ تلقائياً'}
              {saveStatus === 'error' && 'تعذر الحفظ التلقائي'}
            </span>
          </div>

          <Preview resume={resume} template={template} accentColor={accentColor} />
        </div>
      </div>
    </div>
  );
}