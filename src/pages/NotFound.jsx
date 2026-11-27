import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import { L } from '../i18n/lang';

export default function NotFound() {
  useLang(); // re-render when the language changes
  return (
    <div className="page-enter" style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '60vh', gap: '16px',
      textAlign: 'center', padding: '40px 20px',
    }}>
      <div style={{ fontSize: '72px', fontWeight: 900, color: 'var(--accent)', fontFamily: 'var(--mono)' }}>404</div>
      <p style={{ color: 'var(--gray2)', fontSize: '16px', maxWidth: '400px' }}>
        {L("This page doesn't exist or has been moved.", 'Diese Seite gibt es nicht oder sie wurde verschoben.')}
      </p>
      <Link to="/" className="btn-fill" style={{ marginTop: '8px' }}>
        {L('Back to Home', 'Zur Startseite')}
      </Link>
    </div>
  );
}
