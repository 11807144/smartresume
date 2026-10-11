import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';
import Gauge from '../components/Gauge';

const chip = (bg, fg) => ({
  display: 'inline-block', background: bg, color: fg, borderRadius: 12,
  padding: '2px 10px', margin: '3px 0', marginInlineEnd: 4, fontSize: 13, direction: 'ltr'
});

export default function Match() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [jobText, setJobText] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const locale = i18n.language === 'ar' ? 'ar' : 'en-GB';

  const loadHistory = () => api.get(`/match/history/${id}`).then((r) => setHistory(r.data)).catch(() => {});
  useEffect(() => { loadHistory(); }, [id]);

  const check = async () => {
    setMsg('');
    setBusy(true);
    try {
      const { data } = await api.post('/match', { resumeId: id, jobText });
      setResult(data);
      loadHistory();
    } catch (e) {
      setMsg(e.response?.status === 400 ? t('match.tooShort') : t('common.error'));
    }
    setBusy(false);
  };

  return (
    <div style={{ maxWidth: 760, margin: '40px auto', padding: '0 16px' }}>
      <h2>{t('match.title')}</h2>
      <button onClick={() => navigate('/')}>{t('match.backDash')}</button>{' '}
      <button onClick={() => navigate(`/builder/${id}`)}>{t('match.editResume')}</button>

      <p>{t('match.paste')}</p>
      <textarea style={{ width: '100%', boxSizing: 'border-box' }} rows={9} value={jobText}
        placeholder={t('match.placeholder')} aria-label={t('match.paste')}
        onChange={(e) => setJobText(e.target.value)} />
      <br />
      <button className="primary" onClick={check} disabled={busy}>{busy ? t('match.checking') : t('match.check')}</button>
      {msg && <p style={{ color: 'red' }}>{msg}</p>}

      {result && (
        <div style={{ marginTop: 20 }}>
          <div style={{ textAlign: 'center', direction: 'ltr' }}><Gauge score={result.score} /></div>

          {result.recognized === 0 && <p style={{ color: '#b45309' }}>{t('match.noKnown')}</p>}

          <h4>{t('match.breakdown')}</h4>
          <ul>
            {Object.entries(result.breakdown)
              .filter(([k]) => result.weights[k] > 0)
              .map(([k, v]) => <li key={k}>{t(`match.${k}`)}: {v} / {result.weights[k]}</li>)}
          </ul>

          <h4>{t('match.matched')}</h4>
          {result.matched.length === 0 && <p>{t('match.none')}</p>}
          {result.matched.map((k) => <span key={k} style={chip('#dcfce7', '#166534')}>{k}</span>)}

          <h4>{t('match.missing')}</h4>
          {result.missing.length === 0 && <p>{t('match.nothingMissing')}</p>}
          {result.missing.map((k) => <span key={k} style={chip('#fee2e2', '#991b1b')}>{k}</span>)}
          {result.missing.length > 0 && <p style={{ color: '#555' }}>{t('match.tip')}</p>}
        </div>
      )}

      {history.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h4>{t('match.previous')}</h4>
          <ul>
            {history.map((h) => (
              <li key={h._id}>
                <b>{h.score}%</b> ({new Date(h.createdAt).toLocaleString(locale)}) {h.jobSnippet}...
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

