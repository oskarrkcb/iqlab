// Current UI language, readable outside React (game generators, helpers).
// LanguageProvider keeps it in sync; L(en, de) picks the right text.

const STORAGE_KEY = 'iqlab-lang';
const OLD_STORAGE_KEY = 'apexmind-lang';

export function detectLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_STORAGE_KEY);
    if (saved === 'de' || saved === 'en') return saved;
  } catch { /* storage blocked */ }
  const langs = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
  return langs.some(l => typeof l === 'string' && l.toLowerCase().startsWith('de')) ? 'de' : 'en';
}

let current = detectLang();

export function getLang() {
  return current;
}

export function setCurrentLang(lang, persist = true) {
  current = lang === 'de' ? 'de' : 'en';
  if (typeof document !== 'undefined') document.documentElement.lang = current;
  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, current); } catch { /* storage blocked */ }
  }
  return current;
}

/** Pick the text for the current language: L('Correct!', 'Richtig!') */
export function L(en, de) {
  return current === 'de' ? de : en;
}

/** Number formatting in the current language */
export function fmt(n) {
  return Number(n).toLocaleString(current === 'de' ? 'de-DE' : 'en-US');
}
