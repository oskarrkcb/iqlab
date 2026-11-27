import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import LegalLayout, { Section, Missing } from './legal/LegalLayout';
import { ulStyle, strongStyle as S, linkStyle } from './legal/legalStyles';
import { OPERATOR, LEGAL_UPDATED } from './legal/operator';

const Mail = () => <a href={`mailto:${OPERATOR.email}`} style={linkStyle}>{OPERATOR.email}</a>;
const Ext = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" style={linkStyle}>{children}</a>;

function Operator({ lang }) {
  return (
    <>
      <Missing value={OPERATOR.name} label={lang === 'de' ? 'Vor- und Nachname' : 'Full name'} />,{' '}
      <Missing value={OPERATOR.street} label={lang === 'de' ? 'Straße' : 'Street'} />,{' '}
      <Missing value={OPERATOR.city} label={lang === 'de' ? 'PLZ Ort' : 'Postcode town'} />, {OPERATOR.country[lang]}
    </>
  );
}

function PrivacyDE() {
  return (
    <LegalLayout title="Datenschutzerklärung" updated={LEGAL_UPDATED.de}>
      <Section title="1. Verantwortlicher">
        <p>
          Verantwortlich für die Datenverarbeitung auf IQLab ist <Operator lang="de" />.
          E-Mail: <Mail />. Weitere Angaben findest du im <Link to="/imprint" style={linkStyle}>Impressum</Link>.
        </p>
      </Section>

      <Section title="2. Überblick">
        <p>
          IQLab ist eine kostenlose, nicht-kommerzielle Webanwendung für Denk- und Gedächtnistraining.
          Wir verarbeiten nur die Daten, die für den Betrieb nötig sind. Wir verkaufen keine Daten,
          schalten keine Werbung und setzen keine Tracking- oder Marketing-Cookies.
        </p>
      </Section>

      <Section title="3. Aufruf der Website">
        <p>
          Beim Aufruf verarbeitet unser Hosting-Anbieter Vercel technisch notwendige Daten: IP-Adresse,
          Datum und Uhrzeit, aufgerufene Adresse, Browser- und Geräteinformationen. Das ist nötig, um die
          Seite auszuliefern und vor Angriffen zu schützen. Rechtsgrundlage ist unser berechtigtes
          Interesse an einem sicheren Betrieb, Art. 6 Abs. 1 lit. f DSGVO.
        </p>
        <p style={{ marginTop: 12 }}>
          Die Schriftarten liegen auf unserem eigenen Server. Es werden keine Daten an Google Fonts übertragen.
        </p>
      </Section>

      <Section title="4. Reichweitenmessung mit Vercel Web Analytics">
        <p>
          Um zu sehen, welche Seiten genutzt werden, verwenden wir Vercel Web Analytics. Es setzt keine
          Cookies und speichert nichts auf deinem Gerät. Besuche werden nur in zusammengefasster Form
          gezählt. Laut Vercel wird dafür ein täglich wechselnder Hashwert aus Anfragedaten gebildet,
          sodass einzelne Personen nicht über mehrere Tage wiedererkannt werden.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, unser Interesse an einer verbesserten Seite.
        </p>
      </Section>

      <Section title="5. Konto und Anmeldung">
        <ul style={ulStyle}>
          <li><strong style={S}>Registrierung mit E-Mail:</strong> Wir speichern deine E-Mail-Adresse und dein Passwort, das nur verschlüsselt als Hashwert abgelegt wird. Für die Bestätigung und das Zurücksetzen des Passworts schicken wir dir E-Mails.</li>
          <li><strong style={S}>Anmeldung mit Google:</strong> Wenn du dich mit Google anmeldest, übermittelt Google uns deine E-Mail-Adresse, deinen Namen und einen Link zu deinem Google-Profilbild. Wir speichern das im Login-Konto, zeigen Namen und Bild aber nicht öffentlich an. Datenschutzhinweise von Google: <Ext href="https://policies.google.com/privacy">policies.google.com/privacy</Ext>.</li>
          <li><strong style={S}>Rechtsgrundlage:</strong> Erfüllung des Nutzungsvertrags, Art. 6 Abs. 1 lit. b DSGVO.</li>
        </ul>
      </Section>

      <Section title="6. Öffentliches Profil und Rangliste">
        <p>
          Diese Angaben sind für alle Besucher sichtbar, auch ohne Anmeldung: dein Benutzername, dein
          Profilbild und deine Bio, falls du sie angibst, deine Gesamtpunkte und dein Rang. In der
          Tagesrangliste erscheinen außerdem Punkte und Zeitpunkt deines ersten Versuchs.
        </p>
        <p style={{ marginTop: 12 }}>
          Neue Konten bekommen automatisch einen neutralen Namen wie „player_1a2b3c4d“. Du kannst ihn im
          Profil ändern. Bitte wähle keinen Namen, der dich eindeutig identifiziert, wenn du das nicht
          möchtest. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, denn die Rangliste ist Teil des Angebots.
        </p>
      </Section>

      <Section title="7. Spieldaten">
        <p>
          Wir speichern deine Ergebnisse: Spiel, Punkte, richtige Antworten, Schwierigkeit, Dauer und
          Zeitpunkt sowie die Ergebnisse des IQ-Schnelltests. Damit zeigen wir dir Fortschritt, Rekorde und
          Empfehlungen. Die einzelnen Ergebnisse kannst nur du sehen. Öffentlich ist nur die Summe in der
          Rangliste. Der Neuro Score und der geschätzte IQ-Wert sind keine Diagnose. Es findet keine
          automatisierte Entscheidung im Sinne von Art. 22 DSGVO statt.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.
        </p>
      </Section>

      <Section title="8. Speicherung im Browser">
        <p>
          Wir legen in deinem Browser nur ab, was technisch nötig ist: das Anmelde-Token, damit du
          eingeloggt bleibst, und deine gewählte Sprache. Das ist nach § 25 Abs. 2 Nr. 2 TDDDG ohne
          Einwilligung erlaubt, weil der Dienst sonst nicht funktioniert.
        </p>
      </Section>

      <Section title="9. Dienstleister">
        <ul style={ulStyle}>
          <li><strong style={S}>Supabase Inc.</strong>, USA: Datenbank, Anmeldung, Profilbilder und E-Mail-Versand. Die Datenbank liegt in der EU, Region Frankfurt. <Ext href="https://supabase.com/privacy">Datenschutz</Ext></li>
          <li><strong style={S}>Vercel Inc.</strong>, USA: Hosting und Web Analytics. <Ext href="https://vercel.com/legal/privacy-policy">Datenschutz</Ext></li>
          <li><strong style={S}>Google</strong>, nur wenn du die Google-Anmeldung nutzt.</li>
        </ul>
        <p style={{ marginTop: 12 }}>
          Mit Supabase und Vercel bestehen Verträge zur Auftragsverarbeitung. Für mögliche Übermittlungen in
          die USA gelten das EU-US Data Privacy Framework oder EU-Standardvertragsklauseln.
        </p>
      </Section>

      <Section title="10. Speicherdauer und Löschung">
        <p>
          Deine Daten bleiben gespeichert, solange dein Konto besteht. Im{' '}
          <Link to="/profile" style={linkStyle}>Profil</Link> kannst du dein Konto jederzeit selbst löschen.
          Dabei werden Konto, Profil, Profilbild, alle Spielergebnisse und IQ-Tests sofort entfernt.
          Sicherungskopien des Datenbank-Anbieters können Daten noch kurze Zeit enthalten, bis sie
          automatisch überschrieben werden. Server-Protokolle löscht Vercel nach kurzer Zeit automatisch.
        </p>
      </Section>

      <Section title="11. Mindestalter">
        <p>IQLab richtet sich an Personen ab 16 Jahren. Jüngere dürfen ein Konto nur mit Zustimmung ihrer Eltern anlegen.</p>
      </Section>

      <Section title="12. Deine Rechte">
        <ul style={ulStyle}>
          <li>Auskunft über deine gespeicherten Daten, Art. 15 DSGVO</li>
          <li>Berichtigung, Art. 16 DSGVO. Profilangaben kannst du selbst ändern.</li>
          <li>Löschung, Art. 17 DSGVO. Das geht direkt im Profil.</li>
          <li>Einschränkung der Verarbeitung, Art. 18 DSGVO</li>
          <li>Datenübertragbarkeit, Art. 20 DSGVO</li>
          <li>Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen, Art. 21 DSGVO</li>
          <li>Beschwerde bei einer Datenschutz-Aufsichtsbehörde, Art. 77 DSGVO. Zuständig ist zum Beispiel der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg.</li>
        </ul>
        <p style={{ marginTop: 12 }}>Schreib uns dafür einfach an <Mail />.</p>
      </Section>

      <Section title="13. Änderungen">
        <p>Wenn sich das Angebot oder die Rechtslage ändert, passen wir diese Erklärung an. Es gilt immer die Version auf dieser Seite.</p>
      </Section>
    </LegalLayout>
  );
}

function PrivacyEN() {
  return (
    <LegalLayout title="Privacy Policy" updated={LEGAL_UPDATED.en}>
      <Section title="1. Controller">
        <p>
          The controller for data processing on IQLab is <Operator lang="en" />.
          Email: <Mail />. More details are in the <Link to="/imprint" style={linkStyle}>Legal Notice</Link>.
        </p>
      </Section>

      <Section title="2. Overview">
        <p>
          IQLab is a free, non-commercial web app for brain and memory training. We only process the data
          needed to run it. We don't sell data, show no ads and use no tracking or marketing cookies.
        </p>
      </Section>

      <Section title="3. Visiting the website">
        <p>
          When you visit, our hosting provider Vercel processes technically necessary data: IP address,
          date and time, requested address, browser and device information. This is needed to deliver the
          site and protect it from attacks. Legal basis: our legitimate interest in secure operation,
          Art. 6(1)(f) GDPR.
        </p>
        <p style={{ marginTop: 12 }}>Fonts are served from our own server. No data is sent to Google Fonts.</p>
      </Section>

      <Section title="4. Audience measurement with Vercel Web Analytics">
        <p>
          To see which pages are used, we use Vercel Web Analytics. It sets no cookies and stores nothing
          on your device. Visits are only counted in aggregate. According to Vercel, a hash of request data
          that changes daily is used, so individuals are not recognised across days.
          Legal basis: Art. 6(1)(f) GDPR, our interest in improving the site.
        </p>
      </Section>

      <Section title="5. Account and sign-in">
        <ul style={ulStyle}>
          <li><strong style={S}>Sign-up with email:</strong> We store your email address and your password, which is only kept as a secure hash. We send you emails to confirm your address and to reset your password.</li>
          <li><strong style={S}>Sign-in with Google:</strong> If you sign in with Google, Google sends us your email address, your name and a link to your Google profile picture. We store this in your login account but never show your name or picture publicly. Google's privacy policy: <Ext href="https://policies.google.com/privacy">policies.google.com/privacy</Ext>.</li>
          <li><strong style={S}>Legal basis:</strong> performance of the user agreement, Art. 6(1)(b) GDPR.</li>
        </ul>
      </Section>

      <Section title="6. Public profile and leaderboard">
        <p>
          The following is visible to every visitor, even without an account: your username, your avatar
          and bio if you add them, your total points and your rank. The daily leaderboard also shows the
          points and time of your first attempt.
        </p>
        <p style={{ marginTop: 12 }}>
          New accounts automatically get a neutral name like "player_1a2b3c4d". You can change it in your
          profile. If you don't want to be identifiable, please don't use your real name.
          Legal basis: Art. 6(1)(b) GDPR, as the leaderboard is part of the service.
        </p>
      </Section>

      <Section title="7. Game data">
        <p>
          We store your results: game, points, correct answers, difficulty, duration and time, plus your
          quick IQ test results. We use them to show your progress, records and recommendations. Only you
          can see your individual results. Only the total appears publicly in the leaderboard. The Neuro
          Score and the estimated IQ are not a diagnosis. There is no automated decision-making within the
          meaning of Art. 22 GDPR. Legal basis: Art. 6(1)(b) GDPR.
        </p>
      </Section>

      <Section title="8. Storage in your browser">
        <p>
          We only store what is technically necessary in your browser: the sign-in token that keeps you
          logged in and your chosen language. Under § 25(2) no. 2 TDDDG this needs no consent, because the
          service would not work otherwise.
        </p>
      </Section>

      <Section title="9. Service providers">
        <ul style={ulStyle}>
          <li><strong style={S}>Supabase Inc.</strong>, USA: database, sign-in, avatars and sending emails. The database is located in the EU, Frankfurt region. <Ext href="https://supabase.com/privacy">Privacy</Ext></li>
          <li><strong style={S}>Vercel Inc.</strong>, USA: hosting and Web Analytics. <Ext href="https://vercel.com/legal/privacy-policy">Privacy</Ext></li>
          <li><strong style={S}>Google</strong>, only if you use Google sign-in.</li>
        </ul>
        <p style={{ marginTop: 12 }}>
          We have data processing agreements with Supabase and Vercel. Possible transfers to the USA are
          covered by the EU-US Data Privacy Framework or EU Standard Contractual Clauses.
        </p>
      </Section>

      <Section title="10. Retention and deletion">
        <p>
          Your data is kept as long as your account exists. You can delete your account at any time in
          your <Link to="/profile" style={linkStyle}>profile</Link>. This immediately removes your account,
          profile, avatar, all game results and IQ tests. Backups of the database provider may still
          contain data for a short time until they are overwritten automatically. Vercel deletes server
          logs automatically after a short time.
        </p>
      </Section>

      <Section title="11. Minimum age">
        <p>IQLab is meant for people aged 16 and over. Younger people may only create an account with their parents' consent.</p>
      </Section>

      <Section title="12. Your rights">
        <ul style={ulStyle}>
          <li>Access to your stored data, Art. 15 GDPR</li>
          <li>Rectification, Art. 16 GDPR. You can edit your profile yourself.</li>
          <li>Erasure, Art. 17 GDPR. You can do this directly in your profile.</li>
          <li>Restriction of processing, Art. 18 GDPR</li>
          <li>Data portability, Art. 20 GDPR</li>
          <li>Objection to processing based on legitimate interests, Art. 21 GDPR</li>
          <li>Complaint to a data protection authority, Art. 77 GDPR, for example the data protection commissioner of Baden-Württemberg, Germany.</li>
        </ul>
        <p style={{ marginTop: 12 }}>Just email us at <Mail />.</p>
      </Section>

      <Section title="13. Changes">
        <p>If the service or the law changes, we update this policy. The version on this page always applies.</p>
      </Section>
    </LegalLayout>
  );
}

export default function Privacy() {
  const { lang } = useLang();
  return lang === 'de' ? <PrivacyDE /> : <PrivacyEN />;
}
