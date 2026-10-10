import { useTranslation } from 'react-i18next';

export default function LangSwitch() {
  const { i18n, t } = useTranslation();
  return (
    <div style={{ textAlign: 'end', padding: '8px 16px' }}>
      <select aria-label={t('common.language')} value={i18n.language}
        onChange={(e) => i18n.changeLanguage(e.target.value)}>
        <option value="en">English</option>
        <option value="ar">العربية</option>
      </select>
    </div>
  );
}
