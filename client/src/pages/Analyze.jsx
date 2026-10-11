import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';

// put the suggested text into the right place of the resume (null = original text not found)
function applySuggestion(resume, s) {
  const r = JSON.parse(JSON.stringify(resume));
  const swap = (t) => (typeof t === 'string' && s.before && t.includes(s.before) ? t.replace(s.before, s.after) : null);

  if (s.section === 'summary') {
    if (!s.before) { r.summary = s.after; return r; }
    const t = swap(r.summary);
    if (t === null) return null;
    r.summary = t;
    return r;
  }
  if (s.section === 'skills') {
    const t = swap((r.skills || []).join(', '));
    if (t === null) return null;
    r.skills = t.split(/[,\n|]/).map((x) => x.trim()).filter(Boolean);
    return r;
  }
  if (s.section === 'experience') {
    for (const x of r.experience || []) {
      for (let i = 0; i < (x.bullets || []).length; i++) {
        const t = swap(x.bullets[i]);
        if (t !== null) { x.bullets[i] = t; return r; }
      }
    }
    return null;
  }
  if (s.section === 'education') {
    for (const x of r.education || []) {
      for (const k of ['degree', 'school']) {
        const t = swap(x[k]);
        if (t !== null) { x[k] = t; return r; }
      }
    }
    return null;
  }
  return null;
}

export default function Analyze() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setStatus('loading');
      setMsg('');
      try {
        const r = await api.get(`/resumes/${id}`);
        const a = await api.post('/ai/analyze', { resumeId: id, lang: i18n.language });
        if (cancelled) return;
        setResume(r.data);
        setItems(a.data.suggestions.map((s) => ({ ...s, state: 'new', editing: false })));
        setStatus('done');
      } catch {
        if (cancelled) return;
        setMsg(t('analyze.aiError'));
        setStatus('error');
      }
    })();
    return () => { cancelled = true; };
  }, [id, i18n.language]);

  const patch = (i, change) => setItems(items.map((x, j) => (j === i ? { ...x, ...change } : x)));

  const accept = async (i) => {
    const updated = applySuggestion(resume, items[i]);
    if (!updated) { setMsg(t('analyze.notFound')); return; }
    const { title, personal, summary, education, experience, skills, languages, certifications } = updated;
    try {
      await api.put(`/resumes/${id}`, { title, personal, summary, education, experience, skills, languages, certifications });
      setResume(updated);
      patch(i, { state: 'accepted', editing: false });
      setMsg(t('analyze.applied'));
    } catch { setMsg(t('analyze.saveError')); }
  };

  const card = { border: '1px solid #ccc', borderRadius: 6, padding: 12, margin: '12px 0' };

  return (
    <div style={{ maxWidth: 760, margin: '40px auto', padding: '0 16px' }}>
      <h2>{t('analyze.title')}</h2>
      <button onClick={() => navigate('/')}>{t('analyze.backDash')}</button>{' '}
      <button onClick={() => navigate(`/builder/${id}`)}>{t('analyze.editResume')}</button>
      <p style={{ color: '#555' }}>{t('analyze.hint')}</p>

      {status === 'loading' && <p><span className="spinner" />{t('analyze.loading')}</p>}
      {msg && <p style={{ color: status === 'error' ? 'red' : 'green' }}>{msg}</p>}
      {status === 'done' && items.length === 0 && <p>{t('analyze.none')}</p>}

      {items.map((s, i) => (
        <div key={i} style={{ ...card, opacity: s.state === 'dismissed' ? 0.4 : 1 }}>
          <b>{t(`analyze.sections.${s.section}`)}</b>: {s.issue}
          {s.before && (
            <p style={{ color: '#b91c1c', textDecoration: 'line-through', margin: '8px 0' }}>{s.before}</p>
          )}
          {s.editing ? (
            <textarea style={{ width: '100%', boxSizing: 'border-box' }} rows={3} value={s.after}
              onChange={(e) => patch(i, { after: e.target.value })} />
          ) : (
            <p style={{ color: '#15803d', margin: '8px 0' }}>{s.after}</p>
          )}
          {s.state === 'new' && (
            <div>
              <button className="primary" onClick={() => accept(i)}>{t('analyze.accept')}</button>{' '}
              <button onClick={() => patch(i, { editing: !s.editing })}>
                {s.editing ? t('analyze.done') : t('analyze.edit')}
              </button>{' '}
              <button onClick={() => patch(i, { state: 'dismissed' })}>{t('analyze.dismiss')}</button>
            </div>
          )}
          {s.state === 'accepted' && <b style={{ color: 'green' }}>{t('analyze.accepted')}</b>}
          {s.state === 'dismissed' && <b>{t('analyze.dismissed')}</b>}
        </div>
      ))}
    </div>
  );
}


