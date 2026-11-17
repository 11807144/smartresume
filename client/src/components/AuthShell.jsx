import { useTranslation } from 'react-i18next';

const TXT = {
  en: {
    tag: 'Build a resume that gets noticed.',
    sub: 'Create it step by step, check it against any job, and download a polished PDF.',
    pts: ['Guided 7-step builder with live preview', 'Match score against any job description',
      'Two professional PDF templates', 'English and Arabic, free to use']
  },
  ar: {
    tag: 'ابنِ سيرة ذاتية تلفت الانتباه.',
    sub: 'أنشئها خطوة بخطوة، وقارنها بأي وظيفة، ونزّلها بملف PDF أنيق.',
    pts: ['منشئ من 7 خطوات مع معاينة مباشرة', 'نسبة مطابقة مع أي وصف وظيفة',
      'قالبان احترافيان لملف PDF', 'بالعربية والإنجليزية ومجاني']
  }
};

export default function AuthShell({ children }) {
  const { i18n } = useTranslation();
  const x = TXT[i18n.language === 'ar' ? 'ar' : 'en'];
  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <div className="mark">{'\u25C6'} SmartResume</div>
        <h1>{x.tag}</h1>
        <p>{x.sub}</p>
        <ul>{x.pts.map((s) => <li key={s}>{s}</li>)}</ul>
      </aside>
      <main className="auth-main">{children}</main>
    </div>
  );
}
