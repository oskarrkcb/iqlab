import { Link } from 'react-router-dom';
import Footer from '../../components/Footer';
import { L } from '../../i18n/lang';

// Shared frame for Impressum, privacy policy and terms
export default function LegalLayout({ title, updated, children }) {
  return (
    <>
      <div className="page-enter" style={{ maxWidth: 760, margin: '0 auto', padding: '120px 24px 80px' }}>
        <Link to="/" style={backStyle}>← {L('Back', 'Zurück')}</Link>
        <h1 style={titleStyle}>{title}</h1>
        {updated && <p style={{ fontSize: 13, color: 'var(--gray3)', marginBottom: 48 }}>{L('Last updated', 'Stand')}: {updated}</p>}
        <div style={bodyStyle}>{children}</div>
      </div>
      <Footer />
    </>
  );
}

export function Section({ title, children }) {
  return (
    <section>
      <h2 style={h2Style}>{title}</h2>
      {children}
    </section>
  );
}

export function Missing({ value, label }) {
  return value ? value : <span style={{ color: 'var(--red)', fontWeight: 600 }}>[{label}]</span>;
}


const backStyle = { fontSize: 12, color: 'var(--gray3)', textDecoration: 'none', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 };
const titleStyle = { fontSize: 32, fontWeight: 800, color: 'var(--white)', margin: '24px 0 12px', letterSpacing: '-0.02em' };
const bodyStyle = { display: 'flex', flexDirection: 'column', gap: 36, fontSize: 14, color: 'var(--gray2)', lineHeight: 1.8 };
const h2Style = { fontSize: 16, fontWeight: 700, color: 'var(--white)', marginBottom: 8, letterSpacing: '-0.01em' };
