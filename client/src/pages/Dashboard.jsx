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

  const logout = () => { localStorage.removeItem('token'); navigate('/login'); };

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
    <div style={{ maxWidth: 960, margin: '40px auto', padding: '0 16px' }}>
      <h2>{t('dashboard.welcome')}{user ? ` ${user.name}` : ''}</h2>
      <button onClick={() => navigate('/builder')}>{t('dashboard.newResume')}</button>{' '}
      <button onClick={logout}>{t('common.logout')}</button>{' '}
      <Link to="/settings">{t('dashboard.settings')}</Link>{' '}
      <Link to="/privacy">{t('dashboard.privacy')}</Link>

      <h3>{t('dashboard.yourResumes')}</h3>
      <p>
        {t('dashboard.pdfTemplate')}:{' '}
        <select value={template} onChange={(e) => setTemplate(e.target.value)}>
          <option value="classic">{t('dashboard.classic')}</option>
          <option value="modern">{t('dashboard.modern')}</option>
        </select>
      </p>
      {msg && <p style={{ color: 'red' }}>{msg}</p>}
      {resumes.length === 0 && <p>{t('dashboard.noResumes')}</p>}
      <ul>
        {resumes.map((r) => (
          <li key={r._id} style={{ margin: '10px 0' }}>
            <b>{r.title || t('dashboard.untitled')}</b> ({new Date(r.updatedAt).toLocaleDateString(locale)}){' '}
            <Link to={`/builder/${r._id}`}>{t('dashboard.edit')}</Link>{' '}
            <Link to={`/analyze/${r._id}`}>{t('dashboard.ai')}</Link>{' '}
            <Link to={`/match/${r._id}`}>{t('dashboard.match')}</Link>{' '}
            <button onClick={() => download(r._id)}>{t('dashboard.download')}</button>{' '}
            <button onClick={() => remove(r._id)}>{t('dashboard.delete')}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
