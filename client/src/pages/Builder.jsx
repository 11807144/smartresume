import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

const steps = ['personal', 'education', 'experience'];
const empty = { title: '', personal: {}, education: [], experience: [] };
const box = { display: 'block', width: '100%', margin: '6px 0', padding: 6, boxSizing: 'border-box' };

const FIELDS = {
  education: [['school', 'School'], ['degree', 'Degree'], ['start', 'Start year'], ['end', 'End year']],
  experience: [['company', 'Company'], ['role', 'Role'], ['start', 'Start'], ['end', 'End']]
};

export default function Builder() {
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
      title: resume.title, personal: resume.personal,
      education: resume.education, experience: resume.experience
    };
    if (id) await api.put(`/resumes/${id}`, body);
    else { const { data } = await api.post('/resumes', body); setId(data._id); }
  };

  const go = async (finish) => {
    try {
      await save();
      if (finish) navigate('/');
      else { setMsg('Saved'); setStep((s) => Math.min(s + 1, steps.length - 1)); }
    } catch { setMsg('Could not save, is the server running?'); }
  };

  const setPersonal = (k, v) => setResume({ ...resume, personal: { ...resume.personal, [k]: v } });
  const setItem = (key, i, k, v) => setResume({
    ...resume, [key]: resume[key].map((it, j) => (j === i ? { ...it, [k]: v } : it))
  });
  const addItem = (key) => setResume({ ...resume, [key]: [...resume[key], {}] });
  const removeItem = (key, i) => setResume({ ...resume, [key]: resume[key].filter((_, j) => j !== i) });

  const name = steps[step];
  const personalFields = [['fullName', 'Full name'], ['email', 'Email'], ['phone', 'Phone'], ['city', 'City']];

  return (
    <div style={{ maxWidth: 600, margin: '40px auto' }}>
      <h2>Step {step + 1} / {steps.length}: {name}</h2>

      {name === 'personal' && (
        <div>
          <input style={box} placeholder="Resume title (e.g. Software Engineer)" value={resume.title || ''}
            onChange={(e) => setResume({ ...resume, title: e.target.value })} />
          {personalFields.map(([k, label]) => (
            <input key={k} style={box} placeholder={label} value={resume.personal[k] || ''}
              onChange={(e) => setPersonal(k, e.target.value)} />
          ))}
        </div>
      )}

      {name !== 'personal' && (
        <div>
          {resume[name].map((it, i) => (
            <div key={i} style={{ border: '1px solid #ccc', padding: 10, margin: '10px 0' }}>
              {FIELDS[name].map(([k, label]) => (
                <input key={k} style={box} placeholder={label} value={it[k] || ''}
                  onChange={(e) => setItem(name, i, k, e.target.value)} />
              ))}
              {name === 'experience' && (
                <textarea style={box} rows={4} placeholder="Achievements (one per line)"
                  value={(it.bullets || []).join('\n')}
                  onChange={(e) => setItem(name, i, 'bullets', e.target.value.split('\n'))} />
              )}
              <button onClick={() => removeItem(name, i)}>Remove</button>
            </div>
          ))}
          <button onClick={() => addItem(name)}>+ Add {name}</button>
        </div>
      )}

      <p style={{ color: 'green' }}>{msg}</p>
      <button onClick={() => setStep((s) => Math.max(s - 1, 0))} disabled={step === 0}>Back</button>{' '}
      {step < steps.length - 1
        ? <button onClick={() => go(false)}>Save and next</button>
        : <button onClick={() => go(true)}>Save and finish</button>}{' '}
      <button onClick={() => navigate('/')}>Cancel</button>
    </div>
  );
}
