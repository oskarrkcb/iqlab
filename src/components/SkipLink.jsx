import { useLang } from '../i18n/LanguageContext';
import { L } from '../i18n/lang';

export default function SkipLink() {
  useLang(); // re-render when the language changes
  return <a href="#main-content" className="skip-link">{L('Skip to content', 'Zum Inhalt springen')}</a>;
}
