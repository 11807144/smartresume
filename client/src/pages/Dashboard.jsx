import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/me').then((r) => setUser(r.data)).catch(() => {
      localStorage.removeItem('token');
      navigate('/login');
    });
  }, [navigate]);

  const logout = () => { localStorage.removeItem('token'); navigate('/login'); };

  return (
    <div style={{ maxWidth: 600, margin: '60px auto' }}>
      <h2>Welcome{user ? `, ${user.name}` : ''}</h2>
      <p>Your resumes will appear here.</p>
      <button onClick={logout}>Log out</button>
    </div>
  );
}
