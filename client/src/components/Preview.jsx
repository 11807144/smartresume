const list = (a) => (a || []).map((s) => String(s).trim()).filter(Boolean);
const head = { borderBottom: '1px solid #111', margin: '14px 0 6px', fontSize: 12, letterSpacing: 1 };
const dates = (x) => [x.start, x.end].filter(Boolean).join(' - ');

export default function Preview({ resume }) {
  const p = resume.personal || {};
  const contact = [p.email, p.phone, p.city].filter(Boolean).join('  |  ');
  const skills = list(resume.skills);
  const certs = list(resume.certifications);
  const langs = (resume.languages || []).filter((l) => l.name);
  const exp = resume.experience || [];
  const edu = resume.education || [];

  return (
    <div style={{ background: '#fff', color: '#111', padding: 24, border: '1px solid #ccc', fontSize: 13, lineHeight: 1.45, minHeight: 500 }}>
      <h2 style={{ margin: 0 }}>{p.fullName || 'Your name'}</h2>
      <div style={{ color: '#555' }}>{contact}</div>

      {resume.summary && (
        <div><h4 style={head}>SUMMARY</h4><div>{resume.summary}</div></div>
      )}

      {exp.length > 0 && (
        <div>
          <h4 style={head}>EXPERIENCE</h4>
          {exp.map((x, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <b>{[x.role, x.company].filter(Boolean).join(' - ')}</b>
              <div style={{ color: '#555' }}>{dates(x)}</div>
              <ul style={{ margin: '4px 0', paddingLeft: 18 }}>
                {list(x.bullets).map((b, j) => <li key={j}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {edu.length > 0 && (
        <div>
          <h4 style={head}>EDUCATION</h4>
          {edu.map((x, i) => (
            <div key={i} style={{ marginBottom: 6 }}>
              <b>{[x.degree, x.school].filter(Boolean).join(' - ')}</b>
              <div style={{ color: '#555' }}>{dates(x)}</div>
            </div>
          ))}
        </div>
      )}

      {skills.length > 0 && (
        <div><h4 style={head}>SKILLS</h4><div>{skills.join(', ')}</div></div>
      )}

      {langs.length > 0 && (
        <div>
          <h4 style={head}>LANGUAGES</h4>
          <div>{langs.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(', ')}</div>
        </div>
      )}

      {certs.length > 0 && (
        <div>
          <h4 style={head}>CERTIFICATIONS</h4>
          <ul style={{ margin: '4px 0', paddingLeft: 18 }}>
            {certs.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
