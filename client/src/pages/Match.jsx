import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import Gauge from '../components/Gauge';

const chip = (bg, fg) => ({
  display: 'inline-block', background: bg, color: fg, borderRadius: 12,
  padding: '2px 10px', margin: '3px 4px 3px 0', fontSize: 13
});

export default function Match() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [jobText, setJobText] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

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
      setMsg(e.response?.data?.error || 'Something went wrong');
    }
    setBusy(false);
  };

  return (
    <div style={{ maxWidth: 760, margin: '40px auto', padding: '0 16px' }}>
      <h2>Job match</h2>
      <button onClick={() => navigate('/')}>Back to dashboard</button>{' '}
      <button onClick={() => navigate(`/builder/${id}`)}>Edit resume</button>

      <p>Paste a job description (from LinkedIn, Indeed or a careers page):</p>
      <textarea style={{ width: '100%', boxSizing: 'border-box' }} rows={9} value={jobText}
        placeholder="Paste the job description here..." onChange={(e) => setJobText(e.target.value)} />
      <br />
      <button onClick={check} disabled={busy}>{busy ? 'Checking...' : 'Check match'}</button>
      {msg && <p style={{ color: 'red' }}>{msg}</p>}

      {result && (
        <div style={{ marginTop: 20 }}>
          <div style={{ textAlign: 'center' }}><Gauge score={result.score} /></div>

          {result.recognized === 0 && (
            <p style={{ color: '#b45309' }}>
              No known skills were found in this job text, so the score is based on keywords only.
            </p>
          )}

          <h4>Breakdown</h4>
          <ul>
            {Object.entries(result.breakdown)
              .filter(([k]) => result.weights[k] > 0)
              .map(([k, v]) => <li key={k}>{k}: {v} / {result.weights[k]}</li>)}
          </ul>

          <h4>Skills you have (matched)</h4>
          {result.matched.length === 0 && <p>None found.</p>}
          {result.matched.map((k) => <span key={k} style={chip('#dcfce7', '#166534')}>{k}</span>)}

          <h4>Skills missing</h4>
          {result.missing.length === 0 && <p>Nothing missing.</p>}
          {result.missing.map((k) => <span key={k} style={chip('#fee2e2', '#991b1b')}>{k}</span>)}
          {result.missing.length > 0 && (
            <p style={{ color: '#555' }}>
              Add a missing skill to your resume only if you really have it. Otherwise treat it as something to learn.
            </p>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h4>Previous checks</h4>
          <ul>
            {history.map((h) => (
              <li key={h._id}>
                <b>{h.score}%</b> ({new Date(h.createdAt).toLocaleString()}) {h.jobSnippet}...
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
