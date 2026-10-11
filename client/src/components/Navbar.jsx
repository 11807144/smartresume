import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  useLocation();   // re-render the bar when the page changes
  const logged = !!localStorage.getItem('token');

  const logout = () => { localStorage.removeItem('token'); navigate('/login'); };

  return (
    <nav className="nav">
      <div className="nav-in">
        <Link to={logged ? '/' : '/login'} className="brand">SmartResume</Link>
        <div className="nav-links">
          {logged && <Link to="/">{t('dashboard.yourResumes')}</Link>}
          {logged && <Link to="/settings">{t('dashboard.settings')}</Link>}
          <Link to="/privacy">{t('dashboard.privacy')}</Link>
        </div>
        <select aria-label={t('common.language')} value={i18n.language}
          onChange={(e) => i18n.changeLanguage(e.target.value)}>
          <option value="en">English</option>
          <option value="ar">العربية</option>
        </select>
        {logged && <button onClick={logout}>{t('common.logout')}</button>}
      </div>
    </nav>
  );
}
