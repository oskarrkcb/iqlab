import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from './translations';
import { getLang, setCurrentLang } from './lang';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getLang);

  // Keep <html lang> right for screen readers and search engines
  useEffect(() => { setCurrentLang(lang, false); }, [lang]);

  const setLanguage = (l) => setLang(setCurrentLang(l));
  const toggleLang = () => setLanguage(lang === 'en' ? 'de' : 'en');

  const t = translations[lang] || translations.en;

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLang, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  return useContext(LanguageContext);
}
