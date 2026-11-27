import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import LegalLayout, { Section } from './legal/LegalLayout';
import { ulStyle, linkStyle } from './legal/legalStyles';
import { OPERATOR, LEGAL_UPDATED } from './legal/operator';

const Mail = () => <a href={`mailto:${OPERATOR.email}`} style={linkStyle}>{OPERATOR.email}</a>;

function TermsDE() {
  return (
    <LegalLayout title="Nutzungsbedingungen" updated={LEGAL_UPDATED.de}>
      <Section title="1. Anbieter und Geltung">
        <p>
          IQLab wird von der im <Link to="/imprint" style={linkStyle}>Impressum</Link> genannten Person
          betrieben. Diese Bedingungen gelten für die Nutzung von IQLab mit und ohne Konto.
        </p>
      </Section>

      <Section title="2. Leistung">
        <p>
          IQLab ist kostenlos. Es gibt keinen Anspruch darauf, dass die Seite immer erreichbar ist oder
          bestimmte Funktionen dauerhaft bestehen. Wir können das Angebot ändern, pausieren oder einstellen.
        </p>
      </Section>

      <Section title="3. Konto">
        <ul style={ulStyle}>
          <li>Du musst mindestens 16 Jahre alt sein. Jüngere brauchen die Zustimmung ihrer Eltern.</li>
          <li>Pro Person ist ein Konto erlaubt. Halte dein Passwort geheim.</li>
          <li>Du kannst dein Konto jederzeit im <Link to="/profile" style={linkStyle}>Profil</Link> löschen.</li>
        </ul>
      </Section>

      <Section title="4. Benutzername, Profilbild und Bio">
        <p>Diese Angaben sind öffentlich. Nicht erlaubt sind:</p>
        <ul style={ulStyle}>
          <li>Beleidigungen, Hetze, Gewalt, sexuelle oder sonst anstößige Inhalte</li>
          <li>Namen oder Bilder anderer Personen, sich als jemand anderes ausgeben</li>
          <li>Inhalte, an denen du keine Rechte hast, und fremde Marken</li>
          <li>Werbung, Links und persönliche Daten wie Adressen oder Telefonnummern</li>
        </ul>
        <p style={{ marginTop: 12 }}>
          Du erlaubst uns, diese Angaben auf IQLab anzuzeigen, solange dein Konto besteht. Verstöße dürfen
          wir ohne Vorwarnung ändern oder löschen und das Konto sperren.
        </p>
      </Section>

      <Section title="5. Fair Play">
        <p>
          Punkte müssen selbst erspielt sein. Nicht erlaubt sind Bots, Skripte, das Verändern von Anfragen
          an unsere Schnittstellen und jede andere Manipulation von Ergebnissen. Auffällige Ergebnisse
          dürfen wir löschen und betroffene Konten sperren.
        </p>
      </Section>

      <Section title="6. Inhalte melden und Kontakt">
        <p>
          Wenn dir ein Name, Bild oder Text auffällt, der gegen diese Regeln oder gegen Gesetze verstößt,
          schreib an <Mail />. Nenne bitte den Benutzernamen oder den Link zum Profil und kurz den Grund.
          Wir prüfen jede Meldung zügig und sagen dir, was wir entschieden haben. Diese Adresse ist auch
          die Kontaktstelle für Nutzer und Behörden nach dem Digital Services Act. Du kannst uns auf
          Deutsch oder Englisch schreiben.
        </p>
      </Section>

      <Section title="7. Keine Diagnose">
        <p>
          Spiele, Neuro Score und IQ-Schnelltest dienen der Unterhaltung und dem Training. Sie sind kein
          normierter IQ-Test und keine medizinische oder psychologische Diagnose.
        </p>
      </Section>

      <Section title="8. Haftung">
        <p>
          Da IQLab kostenlos ist, haften wir nur für Vorsatz und grobe Fahrlässigkeit. Unberührt bleibt die
          Haftung für Schäden an Leben, Körper oder Gesundheit und nach dem Produkthaftungsgesetz.
        </p>
      </Section>

      <Section title="9. Änderungen und Recht">
        <p>
          Wir können diese Bedingungen anpassen. Bei wichtigen Änderungen informieren wir auf der Seite.
          Es gilt deutsches Recht. Zwingende Verbraucherschutzvorschriften deines Wohnsitzlandes bleiben unberührt.
        </p>
      </Section>
    </LegalLayout>
  );
}

function TermsEN() {
  return (
    <LegalLayout title="Terms of Use" updated={LEGAL_UPDATED.en}>
      <Section title="1. Provider and scope">
        <p>
          IQLab is run by the person named in the <Link to="/imprint" style={linkStyle}>Legal Notice</Link>.
          These terms apply to using IQLab with or without an account.
        </p>
      </Section>

      <Section title="2. Service">
        <p>
          IQLab is free. There is no right to constant availability or to specific features. We may change,
          pause or discontinue the service.
        </p>
      </Section>

      <Section title="3. Account">
        <ul style={ulStyle}>
          <li>You must be at least 16 years old. Younger people need their parents' consent.</li>
          <li>One account per person. Keep your password secret.</li>
          <li>You can delete your account at any time in your <Link to="/profile" style={linkStyle}>profile</Link>.</li>
        </ul>
      </Section>

      <Section title="4. Username, avatar and bio">
        <p>These are public. The following is not allowed:</p>
        <ul style={ulStyle}>
          <li>Insults, hate, violence, sexual or otherwise offensive content</li>
          <li>Names or pictures of other people, or pretending to be someone else</li>
          <li>Content you have no rights to, and other people's trademarks</li>
          <li>Ads, links and personal data such as addresses or phone numbers</li>
        </ul>
        <p style={{ marginTop: 12 }}>
          You allow us to show this information on IQLab as long as your account exists. We may change or
          delete violations without notice and suspend the account.
        </p>
      </Section>

      <Section title="5. Fair play">
        <p>
          Points must be earned by playing. Bots, scripts, tampering with requests to our servers and any
          other manipulation of results are not allowed. We may delete suspicious results and suspend the
          accounts involved.
        </p>
      </Section>

      <Section title="6. Reporting content and contact">
        <p>
          If you notice a name, picture or text that breaks these rules or the law, email <Mail />.
          Please include the username or profile link and a short reason. We review every report promptly
          and tell you what we decided. This address is also the point of contact for users and
          authorities under the EU Digital Services Act. You can write to us in English or German.
        </p>
      </Section>

      <Section title="7. No diagnosis">
        <p>
          Games, the Neuro Score and the quick IQ test are for entertainment and training. They are not a
          standardised IQ test and not a medical or psychological diagnosis.
        </p>
      </Section>

      <Section title="8. Liability">
        <p>
          As IQLab is free, we are only liable for intent and gross negligence. This does not limit
          liability for injury to life, body or health or under the German Product Liability Act.
        </p>
      </Section>

      <Section title="9. Changes and governing law">
        <p>
          We may update these terms and will announce important changes on the site. German law applies.
          Mandatory consumer protection rules of your country of residence remain unaffected.
        </p>
      </Section>
    </LegalLayout>
  );
}

export default function Terms() {
  const { lang } = useLang();
  return lang === 'de' ? <TermsDE /> : <TermsEN />;
}
