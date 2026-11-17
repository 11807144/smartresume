import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  useLocation();   // re-render the bar when the page changes
  const logged = !!localStorage.getItem('token');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const ar = i18n.language === 'ar';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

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
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={ar ? 'تبديل الوضع الداكن' : 'Toggle dark mode'}
          title={ar ? 'تبديل الوضع الداكن' : 'Toggle dark mode'}>{theme === 'dark' ? '\u2600' : '\u263E'}</button>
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
