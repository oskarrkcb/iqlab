import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import LegalLayout, { Section, Missing } from './legal/LegalLayout';
import { linkStyle } from './legal/legalStyles';
import { OPERATOR } from './legal/operator';

function Address({ lang }) {
  return (
    <p>
      <Missing value={OPERATOR.name} label={lang === 'de' ? 'Vor- und Nachname' : 'Full name'} /><br />
      <Missing value={OPERATOR.street} label={lang === 'de' ? 'Straße und Hausnummer' : 'Street and number'} /><br />
      <Missing value={OPERATOR.city} label={lang === 'de' ? 'PLZ und Ort' : 'Postcode and town'} /><br />
      {OPERATOR.country[lang]}
    </p>
  );
}

export default function Imprint() {
  const { lang } = useLang();

  if (lang === 'de') {
    return (
      <LegalLayout title="Impressum">
        <Section title="Angaben gemäß § 5 DDG">
          <Address lang="de" />
        </Section>
        <Section title="Kontakt">
          <p>E-Mail: <a href={`mailto:${OPERATOR.email}`} style={linkStyle}>{OPERATOR.email}</a></p>
        </Section>
        <Section title="Über dieses Angebot">
          <p>
            IQLab ist ein privates, nicht-kommerzielles Projekt. Die Nutzung ist kostenlos,
            es wird keine Werbung geschaltet.
          </p>
        </Section>
        <Section title="Haftung für Inhalte">
          <p>
            Die Inhalte dieser Seite wurden mit größtmöglicher Sorgfalt erstellt. Für die Richtigkeit,
            Vollständigkeit und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden.
            Die Ergebnisse der Spiele, der Neuro Score und der IQ-Schnelltest dienen ausschließlich der
            Unterhaltung und dem Training. Sie sind kein wissenschaftlich normierter IQ-Test und ersetzen
            keine psychologische oder medizinische Diagnostik.
          </p>
        </Section>
        <Section title="Haftung für Links">
          <p>
            Diese Seite enthält Links zu externen Websites Dritter, auf deren Inhalte kein Einfluss besteht.
            Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber verantwortlich.
            Bei Bekanntwerden von Rechtsverletzungen werden derartige Links umgehend entfernt.
          </p>
        </Section>
        <Section title="Datenschutz und Nutzungsbedingungen">
          <p>
            Wie wir mit Daten umgehen, steht in der{' '}
            <Link to="/privacy" style={linkStyle}>Datenschutzerklärung</Link>. Die Regeln für die Nutzung
            stehen in den <Link to="/terms" style={linkStyle}>Nutzungsbedingungen</Link>.
          </p>
        </Section>
      </LegalLayout>
    );
  }

  return (
    <LegalLayout title="Legal Notice">
      <Section title="Information according to § 5 DDG (German Digital Services Act)">
        <Address lang="en" />
      </Section>
      <Section title="Contact">
        <p>Email: <a href={`mailto:${OPERATOR.email}`} style={linkStyle}>{OPERATOR.email}</a></p>
      </Section>
      <Section title="About this service">
        <p>IQLab is a private, non-commercial project. It is free to use and shows no ads.</p>
      </Section>
      <Section title="Liability for content">
        <p>
          The content of this site was created with great care. However, we cannot guarantee that it is
          correct, complete or up to date. Game results, the Neuro Score and the quick IQ test are for
          entertainment and training only. They are not a standardised IQ test and do not replace any
          psychological or medical assessment.
        </p>
      </Section>
      <Section title="Liability for links">
        <p>
          This site contains links to external websites we have no control over. The respective provider
          is always responsible for their content. We remove such links as soon as we learn of any
          legal violation.
        </p>
      </Section>
      <Section title="Privacy and terms">
        <p>
          How we handle data is explained in the <Link to="/privacy" style={linkStyle}>Privacy Policy</Link>.
          The rules for using IQLab are in the <Link to="/terms" style={linkStyle}>Terms of Use</Link>.
        </p>
      </Section>
    </LegalLayout>
  );
}
