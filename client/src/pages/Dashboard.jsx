import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const [user, setUser] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [template, setTemplate] = useState('classic');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();
  const ar = i18n.language === 'ar';
  const locale = ar ? 'ar' : 'en-GB';

  useEffect(() => {
    api.get('/auth/me')
      .then((r) => { setUser(r.data); return api.get('/resumes'); })
      .then((r) => setResumes(r.data))
      .catch(() => { localStorage.removeItem('token'); navigate('/login'); });
  }, [navigate]);

  const remove = async (id) => {
    if (!window.confirm(t('dashboard.confirmDelete'))) return;
    await api.delete(`/resumes/${id}`);
    setResumes(resumes.filter((r) => r._id !== id));
  };

  const download = async (id) => {
    setMsg('');
    try {
      const { data } = await api.get(`/pdf/${id}?template=${template}`, { responseType: 'blob' });
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'resume.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch { setMsg(t('dashboard.pdfError')); }
  };

  const n = resumes.length;
  const count = ar ? `${n} سيرة ذاتية` : `${n} ${n === 1 ? 'resume' : 'resumes'}`;

  return (
    <div className="page">
      <div className="hero">
        <div>
          <h2>{t('dashboard.welcome')}{user ? ` ${user.name}` : ''}</h2>
          <p><span className="stat">{count}</span> {ar ? 'في حسابك' : 'in your account'}</p>
        </div>
        <button className="primary" onClick={() => navigate('/builder')}>{t('dashboard.newResume')}</button>
      </div>

      <div className="row between" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>{t('dashboard.yourResumes')}</h3>
        <div className="row">
          <span className="muted">{t('dashboard.pdfTemplate')}:</span>
          <select value={template} onChange={(e) => setTemplate(e.target.value)}>
            <option value="classic">{t('dashboard.classic')}</option>
            <option value="modern">{t('dashboard.modern')}</option>
          </select>
        </div>
      </div>

      {msg && <p className="error">{msg}</p>}
      {n === 0 && <div className="card empty">{t('dashboard.noResumes')}</div>}

      <div className="grid">
        {resumes.map((r) => (
          <div className="card" key={r._id}>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <div className="avatar">{(r.title || r.personal?.fullName || 'R').trim()[0]?.toUpperCase()}</div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ margin: 0 }}>{r.title || t('dashboard.untitled')}</h3>
                <div className="muted">
                  {r.personal?.fullName ? `${r.personal.fullName} \u2022 ` : ''}
                  {new Date(r.updatedAt).toLocaleDateString(locale)}
                </div>
              </div>
            </div>
            <div className="actions">
              <Link to={`/builder/${r._id}`}>{t('dashboard.edit')}</Link>
              <Link to={`/analyze/${r._id}`}>{t('dashboard.ai')}</Link>
              <Link to={`/match/${r._id}`}>{t('dashboard.match')}</Link>
            </div>
            <div className="actions" style={{ marginTop: 10 }}>
              <button className="primary" onClick={() => download(r._id)}>{t('dashboard.download')}</button>
              <button className="danger" onClick={() => remove(r._id)}>{t('dashboard.delete')}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
