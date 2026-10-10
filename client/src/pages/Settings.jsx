import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';

export default function Settings() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [msg, setMsg] = useState('');

  const remove = async () => {
    if (!window.confirm(t('settings.confirm'))) return;
    try {
      await api.delete('/auth/me');
      localStorage.removeItem('token');
      navigate('/register');
    } catch { setMsg(t('settings.deleteError')); }
  };

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: '0 16px' }}>
      <h2>{t('settings.title')}</h2>
      <button onClick={() => navigate('/')}>{t('common.back')}</button>{' '}
      <Link to="/privacy">{t('settings.privacyLink')}</Link>

      <h3>{t('settings.deleteTitle')}</h3>
      <p>{t('settings.deleteText')}</p>
      <button onClick={remove} style={{ background: '#fee2e2', border: '1px solid #b91c1c', padding: '6px 12px' }}>
        {t('settings.deleteButton')}
      </button>
      {msg && <p style={{ color: 'red' }}>{msg}</p>}
    </div>
  );
}
