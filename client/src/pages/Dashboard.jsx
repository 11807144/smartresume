import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [resumes, setResumes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/me')
      .then((r) => { setUser(r.data); return api.get('/resumes'); })
      .then((r) => setResumes(r.data))
      .catch(() => { localStorage.removeItem('token'); navigate('/login'); });
  }, [navigate]);

  const logout = () => { localStorage.removeItem('token'); navigate('/login'); };

  const remove = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    await api.delete(`/resumes/${id}`);
    setResumes(resumes.filter((r) => r._id !== id));
  };

  return (
    <div style={{ maxWidth: 700, margin: '60px auto' }}>
      <h2>Welcome{user ? `, ${user.name}` : ''}</h2>
      <button onClick={() => navigate('/builder')}>+ New resume</button>{' '}
      <button onClick={logout}>Log out</button>
      <h3>Your resumes</h3>
      {resumes.length === 0 && <p>No resumes yet.</p>}
      <ul>
        {resumes.map((r) => (
          <li key={r._id} style={{ margin: '8px 0' }}>
            <b>{r.title || 'Untitled'}</b> ({new Date(r.updatedAt).toLocaleDateString()}){' '}
            <Link to={`/builder/${r._id}`}>Edit</Link>{' '}
            <button onClick={() => remove(r._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
