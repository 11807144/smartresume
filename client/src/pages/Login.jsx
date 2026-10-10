import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';

export default function Login() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch (err) {
      const s = err.response?.status;
      setError(t(s === 401 ? 'auth.wrongLogin' : s === 400 ? 'auth.invalid' : 'common.error'));
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: '60px auto' }}>
      <h2>{t('auth.logIn')}</h2>
      <form onSubmit={submit}>
        <input type="email" placeholder={t('auth.email')} value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} /><br />
        <input type="password" placeholder={t('auth.password')} value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} /><br />
        <button type="submit">{t('auth.logIn')}</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <p>{t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link></p>
      <p><Link to="/privacy">{t('dashboard.privacy')}</Link></p>
    </div>
  );
}
