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
  const locale = i18n.language === 'ar' ? 'ar' : 'en-GB';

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

  return (
    <div className="page">
      <div className="row between">
        <h2>{t('dashboard.welcome')}{user ? ` ${user.name}` : ''}</h2>
        <button className="primary" onClick={() => navigate('/builder')}>{t('dashboard.newResume')}</button>
      </div>

      <div className="row" style={{ margin: '4px 0 16px' }}>
        <span className="muted">{t('dashboard.pdfTemplate')}:</span>
        <select value={template} onChange={(e) => setTemplate(e.target.value)}>
          <option value="classic">{t('dashboard.classic')}</option>
          <option value="modern">{t('dashboard.modern')}</option>
        </select>
      </div>

      {msg && <p className="error">{msg}</p>}
      {resumes.length === 0 && <div className="card"><p style={{ margin: 0 }}>{t('dashboard.noResumes')}</p></div>}

      <div className="grid">
        {resumes.map((r) => (
          <div className="card" key={r._id}>
            <h3 style={{ margin: 0 }}>{r.title || t('dashboard.untitled')}</h3>
            <div className="muted">
              {r.personal?.fullName ? `${r.personal.fullName} • ` : ''}
              {new Date(r.updatedAt).toLocaleDateString(locale)}
            </div>
            <div className="actions">
              <Link to={`/builder/${r._id}`}>{t('dashboard.edit')}</Link>
              <Link to={`/analyze/${r._id}`}>{t('dashboard.ai')}</Link>
              <Link to={`/match/${r._id}`}>{t('dashboard.match')}</Link>
            </div>
            <div className="actions" style={{ marginTop: 8 }}>
              <button className="primary" onClick={() => download(r._id)}>{t('dashboard.download')}</button>
              <button className="danger" onClick={() => remove(r._id)}>{t('dashboard.delete')}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
