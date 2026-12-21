const list = (a) => (a || []).map((s) => String(s).trim()).filter(Boolean);
const dates = (x) => [x.start, x.end].filter(Boolean).join(' - ');

export default function Preview({ resume, template = 'classic', accentColor = '#111827' }) {
  const p = resume.personal || {};
  const contact = [p.email, p.phone, p.city].filter(Boolean).join('  |  ');
  const skills = list(resume.skills);
  const certs = list(resume.certifications);
  const langs = (resume.languages || []).filter((l) => l.name);
  const exp = resume.experience || [];
  const edu = resume.education || [];

  const isModern = template === 'modern';
  const headStyle = isModern
    ? {
        color: accentColor,
        borderLeft: `3px solid ${accentColor}`,
        paddingLeft: 8,
        margin: '16px 0 8px',
        fontSize: 12,
        letterSpacing: 1.2,
        fontWeight: 700,
      }
    : {
        color: accentColor,
        borderBottom: `1px solid ${accentColor}`,
        paddingBottom: 3,
        margin: '14px 0 6px',
        fontSize: 12,
        letterSpacing: 1,
        fontWeight: 700,
      };

  return (
    <div
      style={{
        background: '#fff',
        color: '#111',
        padding: 24,
        border: '1px solid #d1d5db',
        borderRadius: 6,
        fontSize: 13,
        lineHeight: 1.48,
        minHeight: 500,
      }}
    >
      <div
        style={
          isModern
            ? { borderBottom: `2px solid ${accentColor}`, paddingBottom: 10, marginBottom: 10 }
            : { marginBottom: 8 }
        }
      >
        <h2 style={{ margin: 0, color: isModern ? accentColor : '#111', fontSize: 22 }}>
          {p.fullName || 'Your name'}
        </h2>
        {resume.title && (
          <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginTop: 2 }}>
            {resume.title}
          </div>
        )}
        <div style={{ color: '#555', marginTop: 4 }}>{contact}</div>
      </div>

      {resume.summary && (
        <div>
          <h4 style={headStyle}>SUMMARY</h4>
          <div>{resume.summary}</div>
        </div>
      )}

      {exp.length > 0 && (
        <div>
          <h4 style={headStyle}>EXPERIENCE</h4>
          {exp.map((x, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <b>{[x.role, x.company].filter(Boolean).join(' - ')}</b>
              <div style={{ color: '#555', fontSize: 12 }}>{dates(x)}</div>
              <ul style={{ margin: '4px 0', paddingLeft: 18 }}>
                {list(x.bullets).map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {edu.length > 0 && (
        <div>
          <h4 style={headStyle}>EDUCATION</h4>
          {edu.map((x, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <b>{[x.degree, x.school].filter(Boolean).join(' - ')}</b>
              <div style={{ color: '#555', fontSize: 12 }}>{dates(x)}</div>
            </div>
          ))}
        </div>
      )}

      {skills.length > 0 && (
        <div>
          <h4 style={headStyle}>SKILLS</h4>
          {isModern ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {skills.map((s, i) => (
                <span
                  key={i}
                  style={{
                    background: '#f3f4f6',
                    border: `1px solid ${accentColor}33`,
                    color: '#111',
                    padding: '2px 8px',
                    borderRadius: 4,
                    fontSize: 12,
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          ) : (
            <div>{skills.join(', ')}</div>
          )}
        </div>
      )}

      {langs.length > 0 && (
        <div>
          <h4 style={headStyle}>LANGUAGES</h4>
          <div>{langs.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(', ')}</div>
        </div>
      )}

      {certs.length > 0 && (
        <div>
          <h4 style={headStyle}>CERTIFICATIONS</h4>
          <ul style={{ margin: '4px 0', paddingLeft: 18 }}>
            {certs.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}