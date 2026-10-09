import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [template, setTemplate] = useState('classic');
  const [msg, setMsg] = useState('');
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
    } catch { setMsg('Could not create the PDF, is the server running?'); }
  };

  return (
    <div style={{ maxWidth: 860, margin: '60px auto' }}>
      <h2>Welcome{user ? `, ${user.name}` : ''}</h2>
      <button onClick={() => navigate('/builder')}>+ New resume</button>{' '}
      <button onClick={logout}>Log out</button>

      <h3>Your resumes</h3>
      <p>
        PDF template:{' '}
        <select value={template} onChange={(e) => setTemplate(e.target.value)}>
          <option value="classic">Classic</option>
          <option value="modern">Modern</option>
        </select>
      </p>
      {msg && <p style={{ color: 'red' }}>{msg}</p>}
      {resumes.length === 0 && <p>No resumes yet.</p>}
      <ul>
        {resumes.map((r) => (
          <li key={r._id} style={{ margin: '8px 0' }}>
            <b>{r.title || 'Untitled'}</b> ({new Date(r.updatedAt).toLocaleDateString()}){' '}
            <Link to={`/builder/${r._id}`}>Edit</Link>{' '}
            <Link to={`/analyze/${r._id}`}>AI suggestions</Link>{' '}
            <button onClick={() => download(r._id)}>Download PDF</button>{' '}
            <button onClick={() => remove(r._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
