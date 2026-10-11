import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';

export default function Register() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch (err) {
      const s = err.response?.status;
      setError(t(s === 409 ? 'auth.emailUsed' : s === 400 ? 'auth.invalid' : 'common.error'));
    }
  };

  return (
    <div className="auth card">
      <h2>{t('auth.createAccount')}</h2>
      <form onSubmit={submit}>
        <input placeholder={t('auth.name')} aria-label={t('auth.name')} value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="email" placeholder={t('auth.email')} aria-label={t('auth.email')} value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder={t('auth.passwordHint')} aria-label={t('auth.passwordHint')} value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit" className="primary">{t('auth.register')}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p className="muted">{t('auth.haveAccount')} <Link to="/login">{t('auth.logIn')}</Link></p>
    </div>
  );
}
