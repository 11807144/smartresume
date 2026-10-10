import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.js';
import ar from './ar.js';

const apply = (l) => {
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = l;
  localStorage.setItem('lng', l);
};

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: localStorage.getItem('lng') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});
i18n.on('languageChanged', apply);
apply(i18n.language);

export default i18n;
