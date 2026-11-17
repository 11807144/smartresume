import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';
import AuthShell from '../components/AuthShell';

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
    <AuthShell>
      <div className="auth card">
        <h2>{t('auth.logIn')}</h2>
        <form onSubmit={submit}>
          <input type="email" placeholder={t('auth.email')} aria-label={t('auth.email')} value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder={t('auth.password')} aria-label={t('auth.password')} value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button type="submit" className="primary">{t('auth.logIn')}</button>
        </form>
        {error && <p className="error">{error}</p>}
        <p className="muted">{t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link></p>
      </div>
    </AuthShell>
  );
}
