import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Privacy() {
  const { t } = useTranslation();
  const items = t('privacy.items', { returnObjects: true });
  return (
    <div style={{ maxWidth: 700, margin: '40px auto', padding: '0 16px', lineHeight: 1.7 }}>
      <h2>{t('privacy.title')}</h2>
      <ul>
        {Array.isArray(items) && items.map((x, i) => <li key={i}>{x}</li>)}
      </ul>
      <p><Link to="/">{t('common.back')}</Link></p>
    </div>
  );
}
